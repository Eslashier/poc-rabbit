import { DataSource } from 'typeorm';
import { createReadStream } from 'fs';
import { parse } from 'fast-csv';
import { join } from 'path';
import { Country } from '../../countries/country.entity';
import { State } from '../../states/state.entity';
import { City } from '../../cities/city.entity';
import { Airport } from '../../airports/airport.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'meilisearch_poc',
  entities: [Country, State, City, Airport],
  synchronize: true,
});

async function seedCountries(dataSource: DataSource): Promise<void> {
  console.log('Seeding countries...');
  const filePath = join(__dirname, 'countries-data.csv');
  const repository = dataSource.getRepository(Country);
  const batchSize = 500;
  let batch: Partial<Country>[] = [];

  return new Promise<void>((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ headers: true, ignoreEmpty: true }))
      .on('error', (err) => reject(err))
      .on('data', async (row: any) => {
        batch.push({
          id: parseInt(row.id, 10),
          name: row.name,
          isoCode: row.iso2,
          phoneCode: row.phonecode,
          flag: row.emoji,
        });

        if (batch.length >= batchSize) {
          const currentBatch = [...batch];
          batch = [];
          await repository.save(currentBatch);
        }
      })
      .on('end', async () => {
        if (batch.length) {
          await repository.save(batch);
        }
        console.log('Countries seeded successfully');
        resolve();
      });
  });
}

async function seedStates(dataSource: DataSource): Promise<void> {
  console.log('Seeding states...');
  const filePath = join(__dirname, 'states-data.csv');
  const repository = dataSource.getRepository(State);
  const batchSize = 500;
  let batch: Partial<State>[] = [];

  return new Promise<void>((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ headers: true, ignoreEmpty: true }))
      .on('error', (err) => reject(err))
      .on('data', async (row: any) => {
        batch.push({
          id: parseInt(row.id, 10),
          name: row.name,
          countryId: parseInt(row.country_id, 10),
          status: 'active',
        });

        if (batch.length >= batchSize) {
          const currentBatch = [...batch];
          batch = [];
          await repository.save(currentBatch);
        }
      })
      .on('end', async () => {
        if (batch.length) {
          await repository.save(batch);
        }
        console.log('States seeded successfully');
        resolve();
      });
  });
}

async function seedCities(dataSource: DataSource): Promise<void> {
  console.log('Seeding cities...');
  const filePath = join(__dirname, 'cities-data.csv');
  const repository = dataSource.getRepository(City);
  const batchSize = 500;
  let batch: Partial<City>[] = [];

  return new Promise<void>((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ headers: true, ignoreEmpty: true }))
      .on('error', (err) => reject(err))
      .on('data', async (row: any) => {
        batch.push({
          id: parseInt(row.id, 10),
          name: row.name,
          stateId: parseInt(row.state_id, 10),
          countryId: parseInt(row.country_id, 10),
          status: 'active',
        });

        if (batch.length >= batchSize) {
          const currentBatch = [...batch];
          batch = [];
          await repository.save(currentBatch);
        }
      })
      .on('end', async () => {
        if (batch.length) {
          await repository.save(batch);
        }
        console.log('Cities seeded successfully');
        resolve();
      });
  });
}

async function seedAirports(dataSource: DataSource): Promise<void> {
  console.log('Seeding airports...');
  const filePath = join(__dirname, 'airports-data.txt');
  const repository = dataSource.getRepository(Airport);
  const cityRepository = dataSource.getRepository(City);
  const countryRepository = dataSource.getRepository(Country);
  const batchSize = 500;
  let batch: Partial<Airport>[] = [];

  const cityCache = new Map<string, number>();
  const countryCache = new Map<string, number>();

  const cities = await cityRepository.find();
  const countries = await countryRepository.find();

  cities.forEach((city) => {
    cityCache.set(city.name.toLowerCase(), city.id);
  });

  countries.forEach((country) => {
    countryCache.set(country.isoCode.toUpperCase(), country.id);
  });

  return new Promise<void>((resolve, reject) => {
    createReadStream(filePath)
      .pipe(parse({ headers: true, ignoreEmpty: true, delimiter: '\t' }))
      .on('error', (err) => reject(err))
      .on('data', async (row: any) => {
        const cityId = cityCache.get(row.city?.toLowerCase());
        const countryId = countryCache.get(row.country_code?.toUpperCase());

        if (cityId && countryId && row.iata_code && row.icao_code) {
          batch.push({
            name: row.name,
            iataCode: row.iata_code,
            icaoCode: row.icao_code,
            latitude: parseFloat(row.latitude) || 0,
            longitude: parseFloat(row.longitude) || 0,
            altitude: parseInt(row.altitude) || 0,
            timezone: parseFloat(row.timezone) || 0,
            dst: row.dst || 'U',
            tz: row.tz || 'Unknown',
            type: row.type || 'airport',
            source: row.source || 'OurAirports',
            isActive: true,
            isInternational: false,
            cityId,
            countryId,
          });

          if (batch.length >= batchSize) {
            const currentBatch = [...batch];
            batch = [];
            try {
              await repository.save(currentBatch);
            } catch (error) {
              console.error('Error saving batch:', error);
            }
          }
        }
      })
      .on('end', async () => {
        if (batch.length) {
          try {
            await repository.save(batch);
          } catch (error) {
            console.error('Error saving final batch:', error);
          }
        }
        console.log('Airports seeded successfully');
        resolve();
      });
  });
}

async function runSeeds() {
  try {
    await AppDataSource.initialize();
    console.log('Data Source initialized');

    await seedCountries(AppDataSource);
    await seedStates(AppDataSource);
    await seedCities(AppDataSource);
    await seedAirports(AppDataSource);

    console.log('All seeds completed successfully');
    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('Error running seeds:', error);
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

runSeeds();
