import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Airport } from './airport.entity';
import { AirportsService } from './airports.service';
import { AirportsController } from './airports.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Airport])],
  providers: [AirportsService],
  controllers: [AirportsController],
  exports: [AirportsService],
})
export class AirportsModule {}
