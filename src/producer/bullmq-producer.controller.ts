import { Controller, Post, Body, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SendMessageDto, MessageResponseDto } from '../common/dto/message.dto';
import { QUEUE_NAMES } from '../queues/queue-names';

@Controller('api/bullmq')
export class BullMQProducerController {
  private readonly logger = new Logger(BullMQProducerController.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.MESSAGES) private messagesQueue: Queue,
    @InjectQueue(QUEUE_NAMES.NOTIFICATIONS) private notificationsQueue: Queue,
    @InjectQueue(QUEUE_NAMES.TASKS) private tasksQueue: Queue,
    @InjectQueue(QUEUE_NAMES.SYSTEM_EVENTS) private systemEventsQueue: Queue,
  ) {}

  @Post('send')
  async sendMessage(@Body() sendMessageDto: SendMessageDto): Promise<MessageResponseDto> {
    try {
      const messageData = {
        ...sendMessageDto,
        timestamp: new Date(),
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };

      this.logger.log(`Adding message to queue: ${JSON.stringify(messageData)}`);

      const job = await this.messagesQueue.add('user-message', messageData, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      });

      return {
        id: messageData.id,
        status: 'queued',
        message: `Message queued successfully with job ID: ${job.id}`,
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to queue message: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to queue message: ${error.message}`,
        timestamp: new Date(),
      };
    }
  }

  @Post('send/notification')
  async sendNotification(@Body() sendMessageDto: SendMessageDto): Promise<MessageResponseDto> {
    try {
      const messageData = {
        ...sendMessageDto,
        timestamp: new Date(),
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };

      this.logger.log(`Adding notification to queue: ${JSON.stringify(messageData)}`);

      const job = await this.notificationsQueue.add('notification', messageData, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        priority: 1, // Higher priority for notifications
      });

      return {
        id: messageData.id,
        status: 'queued',
        message: `Notification queued successfully with job ID: ${job.id}`,
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to queue notification: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to queue notification: ${error.message}`,
        timestamp: new Date(),
      };
    }
  }

  @Post('send/task')
  async sendTask(@Body() sendMessageDto: SendMessageDto): Promise<MessageResponseDto> {
    try {
      const messageData = {
        ...sendMessageDto,
        timestamp: new Date(),
        id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };

      this.logger.log(`Adding task to queue: ${JSON.stringify(messageData)}`);

      const job = await this.tasksQueue.add('task-created', messageData, {
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      return {
        id: messageData.id,
        status: 'queued',
        message: `Task queued successfully with job ID: ${job.id}`,
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to queue task: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to queue task: ${error.message}`,
        timestamp: new Date(),
      };
    }
  }

  @Post('send/system-event')
  async sendSystemEvent(@Body() sendMessageDto: SendMessageDto): Promise<MessageResponseDto> {
    try {
      const messageData = {
        ...sendMessageDto,
        timestamp: new Date(),
        id: `sys_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };

      this.logger.log(`Adding system event to queue: ${JSON.stringify(messageData)}`);

      const job = await this.systemEventsQueue.add('system-event', messageData, {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      });

      return {
        id: messageData.id,
        status: 'queued',
        message: `System event queued successfully with job ID: ${job.id}`,
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to queue system event: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to queue system event: ${error.message}`,
        timestamp: new Date(),
      };
    }
  }
}
