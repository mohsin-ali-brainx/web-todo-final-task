import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { NotificationType, Prisma } from '@prisma/client';
import {
  CRON_EXPRESSIONS,
  DEADLINE,
} from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { NotificationsService } from './notifications.service';

type TodoWithUserEmail = Prisma.TodoGetPayload<{
  include: { user: { select: { email: true } } };
}>;

@Injectable()
export class DeadlineScheduler {
  private readonly logger = new Logger(DeadlineScheduler.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Cron(CRON_EXPRESSIONS.EVERY_HOUR)
  async handleDeadlineReminders(): Promise<void> {
    try {
      this.logger.log('Running deadline reminder check');

      const now = new Date();
      const todos24h = await this.findTodosInDueWindow(
        now,
        DEADLINE.NOTIFY_24H_MS,
      );
      const todos1h = await this.findTodosInDueWindow(
        now,
        DEADLINE.NOTIFY_1H_MS,
      );

      for (const todo of todos24h) {
        if (!todo.dueDate) {
          continue;
        }

        await this.sendDeadlineReminder(
          todo.id,
          todo.userId,
          todo.user.email,
          todo.title,
          todo.dueDate,
          NotificationType.DEADLINE_24H,
          'Deadline in 24 hours',
          `Your task "${todo.title}" is due in about 24 hours.`,
          (email, title, date) =>
            this.mailService.sendDeadline24hEmail(email, title, date),
        );
      }

      for (const todo of todos1h) {
        if (!todo.dueDate) {
          continue;
        }

        await this.sendDeadlineReminder(
          todo.id,
          todo.userId,
          todo.user.email,
          todo.title,
          todo.dueDate,
          NotificationType.DEADLINE_1H,
          'Deadline in 1 hour',
          `Your task "${todo.title}" is due in about 1 hour.`,
          (email, title, date) =>
            this.mailService.sendDeadline1hEmail(email, title, date),
        );
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Deadline reminder job failed: ${message}`);
    }
  }

  private async findTodosInDueWindow(
    now: Date,
    targetMs: number,
  ): Promise<TodoWithUserEmail[]> {
    const dueFrom = new Date(now.getTime() + targetMs - DEADLINE.WINDOW_BUFFER_MS);
    const dueTo = new Date(now.getTime() + targetMs + DEADLINE.WINDOW_BUFFER_MS);

    return this.prisma.todo.findMany({
      where: {
        completed: false,
        dueDate: {
          gte: dueFrom,
          lte: dueTo,
        },
      },
      include: {
        user: { select: { email: true } },
      },
    });
  }

  private async sendDeadlineReminder(
    todoId: string,
    userId: string,
    email: string,
    title: string,
    dueDate: Date,
    type: NotificationType,
    notificationTitle: string,
    message: string,
    sendEmail: (email: string, title: string, dueDate: Date) => Promise<void>,
  ): Promise<void> {
    const hasRecent = await this.notificationsService.hasRecentNotification(
      todoId,
      type,
      DEADLINE.RECENT_NOTIFICATION_HOURS,
    );

    if (hasRecent) {
      return;
    }

    await this.notificationsService.createAndNotify({
      userId,
      todoId,
      type,
      title: notificationTitle,
      message,
    });

    void sendEmail(email, title, dueDate);
  }
}
