import { Controller, Get, Param } from '@nestjs/common';
import { AirportsService } from './airports.service';

@Controller('airports')
export class AirportsController {
  constructor(private readonly airportsService: AirportsService) {}

  @Get()
  findAll() {
    return this.airportsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.airportsService.findOne(+id);
  }

  @Get('city/:cityId')
  findByCity(@Param('cityId') cityId: string) {
    return this.airportsService.findByCity(+cityId);
  }

  @Get('country/:countryId')
  findByCountry(@Param('countryId') countryId: string) {
    return this.airportsService.findByCountry(+countryId);
  }

  @Get('iata/:code')
  findByIataCode(@Param('code') code: string) {
    return this.airportsService.findByIataCode(code);
  }
}
