import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { MESSAGE_PATTERNS } from '../common/constants/message-patterns';

@Controller()
export class ConsumerController {
  private readonly logger = new Logger(ConsumerController.name);

  @EventPattern(MESSAGE_PATTERNS.USER_MESSAGE)
  async handleUserMessage(@Payload() data: any) {
    this.logger.log(`Received user message: ${JSON.stringify(data)}`);

    // Simulate message processing
    await this.simulateProcessing();

    this.logger.log(`Processed user message with ID: ${data.id}`);
  }

  @EventPattern(MESSAGE_PATTERNS.NOTIFICATION)
  async handleNotification(@Payload() data: any) {
    this.logger.log(`Received notification: ${JSON.stringify(data)}`);

    // Simulate notification processing
    await this.simulateProcessing();

    this.logger.log(`Processed notification with ID: ${data.id}`);
  }

  @EventPattern(MESSAGE_PATTERNS.TASK_CREATED)
  async handleTaskCreated(@Payload() data: any) {
    this.logger.log(`Received task created event: ${JSON.stringify(data)}`);

    // Simulate task processing
    await this.simulateProcessing();

    this.logger.log(`Processed task created event with ID: ${data.id}`);
  }

  @EventPattern(MESSAGE_PATTERNS.SYSTEM_EVENT)
  async handleSystemEvent(@Payload() data: any) {
    this.logger.log(`Received system event: ${JSON.stringify(data)}`);

    // Simulate system event processing
    await this.simulateProcessing();

    this.logger.log(`Processed system event with ID: ${data.id}`);
  }

  private async simulateProcessing(): Promise<void> {
    // Simulate some async processing time
    return new Promise(resolve => {
      setTimeout(resolve, Math.random() * 1000 + 500); // 500-1500ms processing time
    });
  }
}