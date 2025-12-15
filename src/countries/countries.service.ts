import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Country } from './country.entity';

@Injectable()
export class CountriesService {
  constructor(
    @InjectRepository(Country)
    private readonly countryRepository: Repository<Country>,
  ) {}

  async findAll(): Promise<Country[]> {
    return this.countryRepository.find();
  }

  async findOne(id: number): Promise<Country> {
    return this.countryRepository.findOne({ where: { id } });
  }

  async create(country: Partial<Country>): Promise<Country> {
    const newCountry = this.countryRepository.create(country);
    return this.countryRepository.save(newCountry);
  }

  async createMany(countries: Partial<Country>[]): Promise<Country[]> {
    const newCountries = this.countryRepository.create(countries);
    return this.countryRepository.save(newCountries);
  }
}
