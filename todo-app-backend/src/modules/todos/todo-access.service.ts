import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CollaboratorRole, Prisma, Todo } from '@prisma/client';
import { ERROR_MESSAGES } from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';

const todoWithCollaboratorsInclude = {
  category: true,
  collaborators: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  _count: { select: { collaborators: true } },
} as const;

export type TodoWithCollaborators = Prisma.TodoGetPayload<{
  include: typeof todoWithCollaboratorsInclude;
}>;

@Injectable()
export class TodoAccessService {
  constructor(private readonly prisma: PrismaService) {}

  buildAccessibleTodosWhere(userId: string): Prisma.TodoWhereInput {
    return {
      OR: [
        { userId },
        {
          collaborators: {
            some: {
              userId,
              acceptedAt: { not: null },
            },
          },
        },
      ],
    };
  }

  async ensureCanAccess(userId: string, todoId: string): Promise<Todo> {
    const todo = await this.prisma.todo.findFirst({
      where: {
        id: todoId,
        ...this.buildAccessibleTodosWhere(userId),
      },
    });

    if (!todo) {
      throw new NotFoundException(ERROR_MESSAGES.TODO_NOT_FOUND);
    }

    return todo;
  }

  async ensureCanEdit(userId: string, todoId: string): Promise<Todo> {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: {
        collaborators: {
          where: {
            userId,
            acceptedAt: { not: null },
            role: CollaboratorRole.EDITOR,
          },
        },
      },
    });

    if (!todo) {
      throw new NotFoundException(ERROR_MESSAGES.TODO_NOT_FOUND);
    }

    const isOwner = todo.userId === userId;
    const isEditor = todo.collaborators.length > 0;

    if (!isOwner && !isEditor) {
      throw new ForbiddenException(ERROR_MESSAGES.TODO_EDIT_FORBIDDEN);
    }

    return todo;
  }

  async isOwner(userId: string, todoId: string): Promise<boolean> {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      select: { userId: true },
    });
    return todo?.userId === userId;
  }

  async getParticipantUserIds(todoId: string): Promise<string[]> {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: {
        collaborators: {
          where: { acceptedAt: { not: null } },
          select: { userId: true },
        },
      },
    });

    if (!todo) {
      return [];
    }

    return [
      todo.userId,
      ...todo.collaborators.map((collaborator) => collaborator.userId),
    ];
  }

  async getAccessibleTodoWithRelations(
    userId: string,
    todoId: string,
  ): Promise<TodoWithCollaborators> {
    const todo = await this.prisma.todo.findFirst({
      where: {
        id: todoId,
        ...this.buildAccessibleTodosWhere(userId),
      },
      include: todoWithCollaboratorsInclude,
    });

    if (!todo) {
      throw new NotFoundException(ERROR_MESSAGES.TODO_NOT_FOUND);
    }

    return todo;
  }
}
