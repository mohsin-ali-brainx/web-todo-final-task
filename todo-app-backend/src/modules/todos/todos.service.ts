import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  NotificationType,
  Prisma,
  Priority,
} from '@prisma/client';
import {
  ERROR_MESSAGES,
  PAGINATION,
  SOCKET_EVENTS,
} from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';
import { PaginatedResponse } from '../common/types/paginated-response.type';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateTodoDto, TodoPriorityDto } from './dto/create-todo.dto';
import {
  TodoFilterDto,
  TodoPriorityFilterDto,
  TodoQueryDto,
  TodoSortByDto,
  TodoSortOrderDto,
} from './dto/todo-query.dto';
import { TodoResponseDto } from './dto/todo-response.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodoAccessService, TodoWithCollaborators } from './todo-access.service';

@Injectable()
export class TodosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly todoAccess: TodoAccessService,
    private readonly notificationsService: NotificationsService,
    private readonly gateway: NotificationsGateway,
  ) {}

  async findAll(
    userId: string,
    query: TodoQueryDto,
  ): Promise<PaginatedResponse<TodoResponseDto>> {
    const page = query.page ?? PAGINATION.DEFAULT_PAGE;
    const limit = query.limit ?? PAGINATION.DEFAULT_LIMIT;
    const skip = (page - 1) * limit;

    const where = this.buildListWhere(userId, query);
    const orderBy = this.buildOrderBy(query);

    const [todos, total] = await Promise.all([
      this.prisma.todo.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: true,
          _count: { select: { collaborators: true } },
        },
      }),
      this.prisma.todo.count({ where }),
    ]);

    const data: TodoResponseDto[] = todos.map((todo) => ({
      ...todo,
      collaboratorsCount: todo._count.collaborators,
    }));

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getStats(userId: string): Promise<{
    total: number;
    completed: number;
    pending: number;
    highPriority: number;
  }> {
    const where = this.todoAccess.buildAccessibleTodosWhere(userId);

    const [total, completed, highPriority] = await Promise.all([
      this.prisma.todo.count({ where }),
      this.prisma.todo.count({ where: { ...where, completed: true } }),
      this.prisma.todo.count({
        where: {
          ...where,
          completed: false,
          priority: Priority.HIGH,
        },
      }),
    ]);

    return {
      total,
      completed,
      pending: total - completed,
      highPriority,
    };
  }

  async findOne(userId: string, todoId: string): Promise<TodoResponseDto> {
    const todo = await this.todoAccess.getAccessibleTodoWithRelations(
      userId,
      todoId,
    );

    return this.mapTodoWithCollaborators(todo);
  }

  async create(userId: string, dto: CreateTodoDto): Promise<TodoResponseDto> {
    if (dto.categoryId) {
      await this.ensureCategoryOwnership(userId, dto.categoryId);
    }

    const todo = await this.prisma.todo.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: this.mapPriorityToPrisma(dto.priority),
        categoryId: dto.categoryId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        userId,
      },
      include: {
        category: true,
        _count: { select: { collaborators: true } },
      },
    });

    const response: TodoResponseDto = {
      ...todo,
      collaboratorsCount: todo._count.collaborators,
    };

    this.gateway.emitTodoCreated(userId, response);

    return response;
  }

  async update(
    userId: string,
    todoId: string,
    dto: UpdateTodoDto,
  ): Promise<TodoResponseDto> {
    const existingTodo = await this.todoAccess.ensureCanEdit(userId, todoId);

    if (dto.categoryId) {
      await this.ensureCategoryOwnership(existingTodo.userId, dto.categoryId);
    }

    const data: Prisma.TodoUpdateInput = {};

    if (dto.title !== undefined) {
      data.title = dto.title;
    }
    if (dto.description !== undefined) {
      data.description = dto.description;
    }
    if (dto.priority !== undefined) {
      data.priority = this.mapPriorityToPrisma(dto.priority);
    }
    if (dto.categoryId !== undefined) {
      data.category = dto.categoryId
        ? { connect: { id: dto.categoryId } }
        : { disconnect: true };
    }
    if (dto.dueDate !== undefined) {
      data.dueDate = dto.dueDate ? new Date(dto.dueDate) : null;
    }
    if (dto.completed !== undefined) {
      data.completed = dto.completed;
    }

    const todo = await this.prisma.todo.update({
      where: { id: todoId },
      data,
      include: {
        category: true,
        collaborators: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        _count: { select: { collaborators: true } },
      },
    });

    const response = this.mapTodoWithCollaborators(todo);
    await this.broadcastTodoEvent(todoId, SOCKET_EVENTS.TODO_UPDATED, response);

    return response;
  }

  async remove(userId: string, todoId: string): Promise<{ id: string }> {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
    });

    if (!todo) {
      throw new NotFoundException(ERROR_MESSAGES.TODO_NOT_FOUND);
    }

    if (todo.userId !== userId) {
      throw new ForbiddenException(ERROR_MESSAGES.TODO_DELETE_FORBIDDEN);
    }

    const participantIds = await this.todoAccess.getParticipantUserIds(todoId);

    await this.prisma.todo.delete({ where: { id: todoId } });

    const payload = { id: todoId };
    for (const participantId of participantIds) {
      this.gateway.emitTodoDeleted(participantId, payload);
    }

    return payload;
  }

  async toggle(userId: string, todoId: string): Promise<TodoResponseDto> {
    const existing = await this.todoAccess.ensureCanEdit(userId, todoId);

    const completed = !existing.completed;

    const todo = await this.prisma.todo.update({
      where: { id: todoId },
      data: { completed },
      include: {
        category: true,
        collaborators: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
        _count: { select: { collaborators: true } },
      },
    });

    const response = this.mapTodoWithCollaborators(todo);
    const togglePayload = { id: todoId, completed };

    await this.broadcastTodoEvent(
      todoId,
      SOCKET_EVENTS.TODO_TOGGLE,
      togglePayload,
    );

    if (completed) {
      await this.notificationsService.createAndNotify({
        userId: todo.userId,
        todoId,
        type: NotificationType.TODO_COMPLETED,
        title: 'Task completed',
        message: `Task "${todo.title}" was marked as completed.`,
      });
    }

    return response;
  }

  private buildListWhere(
    userId: string,
    query: TodoQueryDto,
  ): Prisma.TodoWhereInput {
    const where: Prisma.TodoWhereInput =
      this.todoAccess.buildAccessibleTodosWhere(userId);

    if (query.filter === TodoFilterDto.ACTIVE) {
      where.completed = false;
    } else if (query.filter === TodoFilterDto.DONE) {
      where.completed = true;
    }

    if (query.priority && query.priority !== TodoPriorityFilterDto.ALL) {
      where.priority = this.mapPriorityFilterToPrisma(query.priority);
    }

    if (query.search) {
      where.AND = [
        {
          OR: [
            { title: { contains: query.search, mode: 'insensitive' } },
            { description: { contains: query.search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    if (query.category && query.category !== 'all') {
      where.categoryId = query.category;
    }

    return where;
  }

  private buildOrderBy(
    query: TodoQueryDto,
  ): Prisma.TodoOrderByWithRelationInput {
    const sortOrder = query.sortOrder ?? TodoSortOrderDto.DESC;

    switch (query.sortBy) {
      case TodoSortByDto.PRIORITY:
        return { priority: sortOrder };
      case TodoSortByDto.TITLE:
        return { title: sortOrder };
      case TodoSortByDto.DATE:
      default:
        return { createdAt: sortOrder };
    }
  }

  private mapTodoWithCollaborators(
    todo: TodoWithCollaborators,
  ): TodoResponseDto {
    return {
      id: todo.id,
      title: todo.title,
      description: todo.description,
      completed: todo.completed,
      priority: todo.priority,
      dueDate: todo.dueDate,
      userId: todo.userId,
      categoryId: todo.categoryId,
      createdAt: todo.createdAt,
      updatedAt: todo.updatedAt,
      category: todo.category,
      collaboratorsCount: todo._count.collaborators,
      collaborators: todo.collaborators?.map((collaborator) => ({
        id: collaborator.id,
        todoId: collaborator.todoId,
        userId: collaborator.userId,
        role: collaborator.role,
        invitedAt: collaborator.invitedAt,
        acceptedAt: collaborator.acceptedAt,
        user: collaborator.user,
      })),
    };
  }

  private async broadcastTodoEvent(
    todoId: string,
    event: typeof SOCKET_EVENTS.TODO_UPDATED | typeof SOCKET_EVENTS.TODO_TOGGLE,
    payload: TodoResponseDto | { id: string; completed: boolean },
  ): Promise<void> {
    const participantIds = await this.todoAccess.getParticipantUserIds(todoId);

    for (const participantId of participantIds) {
      if (event === SOCKET_EVENTS.TODO_UPDATED) {
        this.gateway.emitTodoUpdated(
          participantId,
          payload as TodoResponseDto,
        );
      } else {
        this.gateway.emitTodoToggle(
          participantId,
          payload as { id: string; completed: boolean },
        );
      }
    }
  }

  private mapPriorityToPrisma(priority: TodoPriorityDto): Priority {
    const map: Record<TodoPriorityDto, Priority> = {
      [TodoPriorityDto.LOW]: Priority.LOW,
      [TodoPriorityDto.MEDIUM]: Priority.MEDIUM,
      [TodoPriorityDto.HIGH]: Priority.HIGH,
    };
    return map[priority];
  }

  private mapPriorityFilterToPrisma(
    priority: TodoPriorityFilterDto,
  ): Priority {
    const map: Record<TodoPriorityFilterDto, Priority> = {
      [TodoPriorityFilterDto.LOW]: Priority.LOW,
      [TodoPriorityFilterDto.MEDIUM]: Priority.MEDIUM,
      [TodoPriorityFilterDto.HIGH]: Priority.HIGH,
      [TodoPriorityFilterDto.ALL]: Priority.MEDIUM,
    };
    return map[priority];
  }

  private async ensureCategoryOwnership(
    userId: string,
    categoryId: string,
  ): Promise<void> {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, userId },
    });

    if (!category) {
      throw new NotFoundException(ERROR_MESSAGES.CATEGORY_NOT_FOUND);
    }
  }
}
