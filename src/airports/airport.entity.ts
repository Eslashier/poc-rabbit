import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { City } from '../cities/city.entity';
import { Country } from '../countries/country.entity';

@Entity('airports')
export class Airport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'city_id' })
  cityId: number;

  @Column({ name: 'country_id' })
  countryId: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ name: 'iata_code', type: 'varchar', length: 3, unique: true })
  iataCode: string;

  @Column({ name: 'icao_code', type: 'varchar', length: 4, unique: true })
  icaoCode: string;

  @Column({ type: 'decimal', precision: 10, scale: 6 })
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 6 })
  longitude: number;

  @Column({ type: 'int' })
  altitude: number;

  @Column({ type: 'int' })
  timezone: number;

  @Column({ type: 'varchar', length: 1 })
  dst: string;

  @Column({ type: 'varchar', length: 50 })
  tz: string;

  @Column({ type: 'varchar', length: 50 })
  type: string;

  @Column({ type: 'varchar', length: 50 })
  source: string;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'is_international', type: 'boolean', default: false })
  isInternational: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => City, { eager: false })
  @JoinColumn({ name: 'city_id' })
  city?: City;

  @ManyToOne(() => Country, { eager: false })
  @JoinColumn({ name: 'country_id' })
  country?: Country;
}
