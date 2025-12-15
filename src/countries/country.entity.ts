import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { State } from '../states/state.entity';

@Entity('countries')
export class Country {
  @PrimaryColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 5, name: 'iso_code' })
  isoCode: string;

  @Column({ type: 'varchar', length: 5, name: 'phone_code' })
  phoneCode: string;

  @Column({ type: 'varchar', length: 5 })
  flag: string;

  @OneToMany(() => State, (state) => state.country)
  states: State[];
}
