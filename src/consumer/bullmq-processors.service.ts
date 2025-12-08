import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../queues/queue-names';

@Processor(QUEUE_NAMES.MESSAGES)
export class MessagesProcessor extends WorkerHost {
  private readonly logger = new Logger(MessagesProcessor.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing message job ${job.id}: ${JSON.stringify(job.data)}`);

    try {
      // Simulate message processing
      await this.simulateProcessing();

      this.logger.log(`Successfully processed message with ID: ${job.data.id}`);

      return {
        processed: true,
        messageId: job.data.id,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Error processing message job ${job.id}: ${error.message}`, error.stack);
      throw error; // BullMQ will handle retries
    }
  }

  private async simulateProcessing(): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 1000 + 500); // 500-1500ms processing time
    });
  }
}

@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing notification job ${job.id}: ${JSON.stringify(job.data)}`);

    try {
      // Simulate notification processing
      await this.simulateProcessing();

      this.logger.log(`Successfully processed notification with ID: ${job.data.id}`);

      return {
        processed: true,
        notificationId: job.data.id,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Error processing notification job ${job.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async simulateProcessing(): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 800 + 300); // 300-1100ms processing time
    });
  }
}

@Processor(QUEUE_NAMES.TASKS)
export class TasksProcessor extends WorkerHost {
  private readonly logger = new Logger(TasksProcessor.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing task job ${job.id}: ${JSON.stringify(job.data)}`);

    try {
      // Simulate task processing
      await this.simulateProcessing();

      this.logger.log(`Successfully processed task with ID: ${job.data.id}`);

      return {
        processed: true,
        taskId: job.data.id,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Error processing task job ${job.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async simulateProcessing(): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 2000 + 1000); // 1000-3000ms processing time
    });
  }
}

@Processor(QUEUE_NAMES.SYSTEM_EVENTS)
export class SystemEventsProcessor extends WorkerHost {
  private readonly logger = new Logger(SystemEventsProcessor.name);

  async process(job: Job): Promise<any> {
    this.logger.log(`Processing system event job ${job.id}: ${JSON.stringify(job.data)}`);

    try {
      // Simulate system event processing
      await this.simulateProcessing();

      this.logger.log(`Successfully processed system event with ID: ${job.data.id}`);

      return {
        processed: true,
        eventId: job.data.id,
        processedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Error processing system event job ${job.id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async simulateProcessing(): Promise<void> {
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 1500 + 500); // 500-2000ms processing time
    });
  }
}
