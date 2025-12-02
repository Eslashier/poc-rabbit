import { Injectable, Inject, OnApplicationShutdown } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, lastValueFrom } from 'rxjs';

@Injectable()
export class RedisService implements OnApplicationShutdown {
  constructor(
    @Inject('REDIS_SERVICE') private readonly redisClient: ClientProxy,
  ) {}

  async sendMessage(pattern: string, data: any): Promise<void> {
    // emit() returns Observable<any> but we don't wait for response
    // Using lastValueFrom for fire-and-forget patterns
    await lastValueFrom(this.redisClient.emit(pattern, data));
  }

  async sendMessageAndWaitForResponse(pattern: string, data: any): Promise<any> {
    // send() returns Observable<any> and we wait for the first response
    // Using firstValueFrom for request-response patterns
    return firstValueFrom(this.redisClient.send(pattern, data));
  }

  async sendMessageWithTimeout(
    pattern: string,
    data: any,
    timeoutMs: number = 5000
  ): Promise<any> {
    // Add timeout handling for more robust error handling
    const { timeout } = await import('rxjs/operators');
    return firstValueFrom(
      this.redisClient.send(pattern, data).pipe(timeout(timeoutMs))
    );
  }

  async onApplicationShutdown(signal?: string) {
    console.log(`Shutting down Redis service due to ${signal || 'application shutdown'}`);
    await this.redisClient.close();
  }
}