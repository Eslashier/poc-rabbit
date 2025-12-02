import { Module } from '@nestjs/common';
import { RedisModule } from './redis/redis.module';
import { ProducerController } from './producer/producer.controller';
import { ConsumerController } from './consumer/consumer.controller';

@Module({
  imports: [RedisModule],
  controllers: [ProducerController, ConsumerController],
  providers: [],
})
export class AppModule {}