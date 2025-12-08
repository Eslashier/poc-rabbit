import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { QUEUE_NAMES } from './queue-names';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.MESSAGES },
      { name: QUEUE_NAMES.NOTIFICATIONS },
      { name: QUEUE_NAMES.TASKS },
      { name: QUEUE_NAMES.SYSTEM_EVENTS },
    ),
  ],
  exports: [BullModule],
})
export class QueuesModule {}
