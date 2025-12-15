import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { City } from './city.entity';

@Injectable()
export class CitiesService {
  constructor(
    @InjectRepository(City)
    private readonly cityRepository: Repository<City>,
  ) {}

  async findAll(): Promise<City[]> {
    return this.cityRepository.find({ relations: ['state', 'country'] });
  }

  async findOne(id: number): Promise<City> {
    return this.cityRepository.findOne({
      where: { id },
      relations: ['state', 'country']
    });
  }

  async findByState(stateId: number): Promise<City[]> {
    return this.cityRepository.find({
      where: { stateId },
      relations: ['state', 'country']
    });
  }

  async findByCountry(countryId: number): Promise<City[]> {
    return this.cityRepository.find({
      where: { countryId },
      relations: ['state', 'country']
    });
  }

  async createMany(cities: Partial<City>[]): Promise<City[]> {
    const newCities = this.cityRepository.create(cities);
    return this.cityRepository.save(newCities);
  }
}
