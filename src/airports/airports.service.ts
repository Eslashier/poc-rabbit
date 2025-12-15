import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Airport } from './airport.entity';

@Injectable()
export class AirportsService {
  constructor(
    @InjectRepository(Airport)
    private readonly airportRepository: Repository<Airport>,
  ) {}

  async findAll(): Promise<Airport[]> {
    return this.airportRepository.find({ relations: ['city', 'country'] });
  }

  async findOne(id: number): Promise<Airport> {
    return this.airportRepository.findOne({
      where: { id },
      relations: ['city', 'country']
    });
  }

  async findByCity(cityId: number): Promise<Airport[]> {
    return this.airportRepository.find({
      where: { cityId },
      relations: ['city', 'country']
    });
  }

  async findByCountry(countryId: number): Promise<Airport[]> {
    return this.airportRepository.find({
      where: { countryId },
      relations: ['city', 'country']
    });
  }

  async findByIataCode(iataCode: string): Promise<Airport> {
    return this.airportRepository.findOne({
      where: { iataCode },
      relations: ['city', 'country']
    });
  }

  async createMany(airports: Partial<Airport>[]): Promise<Airport[]> {
    const newAirports = this.airportRepository.create(airports);
    return this.airportRepository.save(newAirports);
  }
}
