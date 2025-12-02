import { Controller, Post, Body, Logger } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { SendMessageDto, MessageResponseDto } from '../common/dto/message.dto';
import { MESSAGE_PATTERNS } from '../common/constants/message-patterns';

@Controller('api')
export class ProducerController {
  private readonly logger = new Logger(ProducerController.name);

  constructor(private readonly redisService: RedisService) {}

  @Post('send')
  async sendMessage(@Body() sendMessageDto: SendMessageDto): Promise<MessageResponseDto> {
    try {
      const messageData = {
        ...sendMessageDto,
        timestamp: new Date(),
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      };

      this.logger.log(`Sending message: ${JSON.stringify(messageData)}`);

      await this.redisService.sendMessage(MESSAGE_PATTERNS.USER_MESSAGE, messageData);

      return {
        id: messageData.id,
        status: 'sent',
        message: 'Message sent successfully',
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to send message: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to send message: ${error.message}`,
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

      this.logger.log(`Sending notification: ${JSON.stringify(messageData)}`);

      await this.redisService.sendMessage(MESSAGE_PATTERNS.NOTIFICATION, messageData);

      return {
        id: messageData.id,
        status: 'sent',
        message: 'Notification sent successfully',
        timestamp: messageData.timestamp,
      };
    } catch (error) {
      this.logger.error(`Failed to send notification: ${error.message}`, error.stack);
      return {
        id: 'error',
        status: 'failed',
        message: `Failed to send notification: ${error.message}`,
        timestamp: new Date(),
      };
    }
  }
}