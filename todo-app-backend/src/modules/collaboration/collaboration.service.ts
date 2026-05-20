import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CollaboratorRole, NotificationType, Prisma } from '@prisma/client';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { TodoAccessService } from '../todos/todo-access.service';
import {
  AcceptCollaborationDto,
  CollaboratorRoleDto,
  InviteCollaboratorDto,
} from './dto/invite-collaborator.dto';
import {
  CollaboratorResponseDto,
  PendingCollaborationDto,
} from './dto/collaborator-response.dto';

type CollaboratorWithUser = Prisma.TodoCollaboratorGetPayload<{
  include: { user: { select: { id: true; name: true; email: true } } };
}>;

@Injectable()
export class CollaborationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly notificationsService: NotificationsService,
    private readonly gateway: NotificationsGateway,
    private readonly todoAccess: TodoAccessService,
  ) {}

  async invite(
    ownerId: string,
    todoId: string,
    dto: InviteCollaboratorDto,
  ): Promise<CollaboratorResponseDto> {
    const todo = await this.prisma.todo.findUnique({
      where: { id: todoId },
      include: { user: true },
    });

    if (!todo) {
      throw new NotFoundException(ERROR_MESSAGES.TODO_NOT_FOUND);
    }

    if (todo.userId !== ownerId) {
      throw new ForbiddenException(ERROR_MESSAGES.INVITE_OWNER_ONLY);
    }

    const invitee = await this.findInvitee(dto);

    if (invitee.id === ownerId) {
      throw new BadRequestException(ERROR_MESSAGES.CANNOT_INVITE_OWNER);
    }

    const existing = await this.prisma.todoCollaborator.findUnique({
      where: {
        todoId_userId: { todoId, userId: invitee.id },
      },
    });

    if (existing) {
      throw new BadRequestException(ERROR_MESSAGES.ALREADY_COLLABORATOR);
    }

    const collaborator = await this.prisma.todoCollaborator.create({
      data: {
        todoId,
        userId: invitee.id,
        role: this.mapRoleToPrisma(dto.role),
        acceptedAt: null,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    void this.mailService.sendCollaborationInviteEmail(
      invitee.email,
      todo.user.name,
      todo.title,
      todoId,
    );

    await this.notificationsService.createAndNotify({
      userId: invitee.id,
      todoId,
      type: NotificationType.COLLABORATION_INVITE,
      title: 'Collaboration invitation',
      message: `${todo.user.name} invited you to collaborate on "${todo.title}".`,
      data: { todoId, inviterId: ownerId },
    });

    this.gateway.emitCollaborationInvite(invitee.id, {
      todoId,
      todoTitle: todo.title,
      inviterName: todo.user.name,
    });

    return this.mapCollaborator(collaborator);
  }

  async decline(userId: string, todoId: string): Promise<{ todoId: string }> {
    const collaborator = await this.prisma.todoCollaborator.findUnique({
      where: {
        todoId_userId: { todoId, userId },
      },
    });

    if (!collaborator) {
      throw new NotFoundException('Invitation not found');
    }

    if (collaborator.acceptedAt) {
      throw new BadRequestException('Invitation already accepted');
    }

    await this.prisma.todoCollaborator.delete({
      where: { id: collaborator.id },
    });

    return { todoId };
  }

  async accept(
    userId: string,
    todoId: string,
    dto: AcceptCollaborationDto,
  ): Promise<CollaboratorResponseDto> {
    if (dto.todoId !== todoId) {
      throw new BadRequestException(ERROR_MESSAGES.INVITE_TODO_ID_MISMATCH);
    }

    const collaborator = await this.prisma.todoCollaborator.findUnique({
      where: {
        todoId_userId: { todoId, userId },
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        todo: { include: { user: true } },
      },
    });

    if (!collaborator) {
      throw new NotFoundException(ERROR_MESSAGES.INVITE_NOT_FOUND);
    }

    if (collaborator.acceptedAt) {
      throw new BadRequestException(ERROR_MESSAGES.INVITE_ALREADY_ACCEPTED);
    }

    const updated = await this.prisma.todoCollaborator.update({
      where: { id: collaborator.id },
      data: { acceptedAt: new Date() },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    await this.notificationsService.createAndNotify({
      userId: collaborator.todo.userId,
      todoId,
      type: NotificationType.COLLABORATION_ACCEPTED,
      title: 'Collaboration accepted',
      message: `${collaborator.user.name} accepted your invitation for "${collaborator.todo.title}".`,
    });

    this.gateway.emitCollaborationAccepted(collaborator.todo.userId, {
      todoId,
      collaboratorName: collaborator.user.name,
    });

    return this.mapCollaborator(updated);
  }

  async remove(
    ownerId: string,
    todoId: string,
    targetUserId: string,
  ): Promise<{ todoId: string; userId: string }> {
    const isOwner = await this.todoAccess.isOwner(ownerId, todoId);

    if (!isOwner) {
      throw new ForbiddenException(ERROR_MESSAGES.INVITE_REMOVE_OWNER_ONLY);
    }

    const collaborator = await this.prisma.todoCollaborator.findUnique({
      where: {
        todoId_userId: { todoId, userId: targetUserId },
      },
    });

    if (!collaborator) {
      throw new NotFoundException(ERROR_MESSAGES.COLLABORATOR_NOT_FOUND);
    }

    await this.prisma.todoCollaborator.delete({
      where: { id: collaborator.id },
    });

    this.gateway.emitCollaborationRemoved(targetUserId, { todoId });

    return { todoId, userId: targetUserId };
  }

  async listCollaborators(
    userId: string,
    todoId: string,
  ): Promise<CollaboratorResponseDto[]> {
    await this.todoAccess.ensureCanAccess(userId, todoId);

    const collaborators = await this.prisma.todoCollaborator.findMany({
      where: { todoId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { invitedAt: 'asc' },
    });

    return collaborators.map((collaborator) =>
      this.mapCollaborator(collaborator),
    );
  }

  async getPendingInvitations(
    userId: string,
  ): Promise<PendingCollaborationDto[]> {
    const pending = await this.prisma.todoCollaborator.findMany({
      where: {
        userId,
        acceptedAt: null,
      },
      include: {
        todo: { include: { user: true } },
      },
      orderBy: { invitedAt: 'desc' },
    });

    return pending.map((item) => ({
      id: item.id,
      todoId: item.todoId,
      todoTitle: item.todo.title,
      ownerName: item.todo.user.name,
      role: item.role,
      invitedAt: item.invitedAt,
    }));
  }

  private async findInvitee(
    dto: InviteCollaboratorDto,
  ): Promise<{ id: string; email: string; name: string }> {
    if (dto.email) {
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase().trim() },
      });

      if (!user) {
        throw new NotFoundException(ERROR_MESSAGES.INVITE_USER_NOT_FOUND_EMAIL);
      }

      return user;
    }

    if (dto.username) {
      const user = await this.prisma.user.findFirst({
        where: {
          name: { equals: dto.username.trim(), mode: 'insensitive' },
        },
      });

      if (!user) {
        throw new NotFoundException(
          ERROR_MESSAGES.INVITE_USER_NOT_FOUND_USERNAME,
        );
      }

      return user;
    }

    throw new BadRequestException(ERROR_MESSAGES.INVITE_EMAIL_OR_USERNAME);
  }

  private mapRoleToPrisma(role: CollaboratorRoleDto): CollaboratorRole {
    return role === CollaboratorRoleDto.EDITOR
      ? CollaboratorRole.EDITOR
      : CollaboratorRole.VIEWER;
  }

  private mapCollaborator(
    collaborator: CollaboratorWithUser,
  ): CollaboratorResponseDto {
    return {
      id: collaborator.id,
      todoId: collaborator.todoId,
      userId: collaborator.userId,
      role: collaborator.role,
      invitedAt: collaborator.invitedAt,
      acceptedAt: collaborator.acceptedAt,
      user: collaborator.user,
    };
  }
}
