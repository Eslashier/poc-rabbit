import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { State } from '../states/state.entity';
import { Country } from '../countries/country.entity';

@Entity('cities')
export class City {
  @PrimaryColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'state_id' })
  stateId: number;

  @Column({ name: 'country_id' })
  countryId: number;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @ManyToOne(() => State, (state) => state.cities)
  @JoinColumn({ name: 'state_id' })
  state: State;

  @ManyToOne(() => Country)
  @JoinColumn({ name: 'country_id' })
  country: Country;
}
