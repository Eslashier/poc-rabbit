import { Injectable, OnApplicationShutdown } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class AlternativeRedisService implements OnApplicationShutdown {
  private publisher: Redis;
  private subscriber: Redis;
  private messageHandlers: Map<string, (data: any) => void> = new Map();

  constructor() {
    // Separate connections for pub/sub pattern
    this.publisher = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD,
    });

    this.subscriber = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD,
    });

    // Set up message handling
    this.subscriber.on('message', (channel, message) => {
      const handler = this.messageHandlers.get(channel);
      if (handler) {
        try {
          const data = JSON.parse(message);
          handler(data);
        } catch (error) {
          console.error(`Error parsing message from ${channel}:`, error);
        }
      }
    });
  }

  // Pure Promise-based API - no RxJS needed
  async sendMessage(pattern: string, data: any): Promise<void> {
    const message = JSON.stringify(data);
    await this.publisher.publish(pattern, message);
  }

  // Subscribe to patterns
  async subscribeToPattern(pattern: string, handler: (data: any) => void): Promise<void> {
    this.messageHandlers.set(pattern, handler);
    await this.subscriber.subscribe(pattern);
  }

  // Unsubscribe from patterns
  async unsubscribeFromPattern(pattern: string): Promise<void> {
    this.messageHandlers.delete(pattern);
    await this.subscriber.unsubscribe(pattern);
  }

  // Request-response pattern (using temporary channels)
  async sendMessageAndWaitForResponse(
    pattern: string,
    data: any,
    timeoutMs: number = 5000
  ): Promise<any> {
    const responseChannel = `${pattern}.response.${Date.now()}.${Math.random()}`;

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.unsubscribeFromPattern(responseChannel);
        reject(new Error(`Request timeout after ${timeoutMs}ms`));
      }, timeoutMs);

      // Subscribe to response
      this.subscribeToPattern(responseChannel, (response) => {
        clearTimeout(timeout);
        this.unsubscribeFromPattern(responseChannel);
        resolve(response);
      });

      // Send request with response channel
      this.sendMessage(pattern, {
        ...data,
        responseChannel
      });
    });
  }

  async onApplicationShutdown(signal?: string) {
    console.log(`Shutting down Redis service due to ${signal || 'application shutdown'}`);
    await this.publisher.quit();
    await this.subscriber.quit();
  }
}

// Usage example without any RxJS:
/*
@Controller('api')
export class ProducerController {
  constructor(private readonly redisService: AlternativeRedisService) {}

  @Post('send')
  async sendMessage(@Body() dto: SendMessageDto) {
    // Pure Promise-based - no RxJS conversion needed
    await this.redisService.sendMessage('user.message', dto);
    return { status: 'sent' };
  }
}
*/