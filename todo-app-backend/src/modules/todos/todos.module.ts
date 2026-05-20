import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { TodoAccessService } from './todo-access.service';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

@Module({
  imports: [NotificationsModule],
  controllers: [TodosController],
  providers: [TodosService, TodoAccessService],
  exports: [TodosService, TodoAccessService],
})
export class TodosModule {}
