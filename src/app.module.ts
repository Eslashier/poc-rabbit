import { Module } from '@nestjs/common';
import { QueuesModule } from './queues/queues.module';
import { BullMQProducerController } from './producer/bullmq-producer.controller';
import {
  MessagesProcessor,
  NotificationsProcessor,
  TasksProcessor,
  SystemEventsProcessor,
} from './consumer/bullmq-processors.service';

@Module({
  imports: [QueuesModule],
  controllers: [BullMQProducerController],
  providers: [
    MessagesProcessor,
    NotificationsProcessor,
    TasksProcessor,
    SystemEventsProcessor,
  ],
})
export class AppModule {}