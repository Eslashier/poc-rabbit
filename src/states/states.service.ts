import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { State } from './state.entity';

@Injectable()
export class StatesService {
  constructor(
    @InjectRepository(State)
    private readonly stateRepository: Repository<State>,
  ) {}

  async findAll(): Promise<State[]> {
    return this.stateRepository.find({ relations: ['country'] });
  }

  async findOne(id: number): Promise<State> {
    return this.stateRepository.findOne({
      where: { id },
      relations: ['country']
    });
  }

  async findByCountry(countryId: number): Promise<State[]> {
    return this.stateRepository.find({
      where: { countryId },
      relations: ['country']
    });
  }

  async createMany(states: Partial<State>[]): Promise<State[]> {
    const newStates = this.stateRepository.create(states);
    return this.stateRepository.save(newStates);
  }
}
