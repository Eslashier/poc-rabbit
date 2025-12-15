import { Controller, Get, Post, Query } from '@nestjs/common';
import { MeilisearchService } from './meilisearch.service';
import { IntelligentSearchService } from './intelligent-search.service';
import { CitiesService } from '../cities/cities.service';
import { AirportsService } from '../airports/airports.service';
import { CountriesService } from '../countries/countries.service';
import { StatesService } from '../states/states.service';

@Controller('search')
export class SearchController {
  constructor(
    private readonly meilisearchService: MeilisearchService,
    private readonly intelligentSearchService: IntelligentSearchService,
    private readonly citiesService: CitiesService,
    private readonly airportsService: AirportsService,
    private readonly countriesService: CountriesService,
    private readonly statesService: StatesService,
  ) {}

  @Post('sync-cities')
  async syncCities() {
    const cities = await this.citiesService.findAll();

    const documents = cities.map((city) => ({
      id: city.id.toString(),
      name: city.name,
      stateId: city.stateId,
      stateName: city.state?.name || '',
      countryId: city.countryId,
      countryName: city.country?.name || '',
      status: city.status,
    }));

    await this.meilisearchService.createIndex('cities');
    await this.meilisearchService.addDocuments('cities', documents);

    return {
      message: 'Cities synced to Meilisearch',
      count: documents.length,
    };
  }

  @Post('sync-airports')
  async syncAirports() {
    const airports = await this.airportsService.findAll();

    const documents = airports.map((airport) => ({
      id: airport.id.toString(),
      name: airport.name,
      iataCode: airport.iataCode,
      icaoCode: airport.icaoCode,
      cityId: airport.cityId,
      cityName: airport.city?.name || '',
      countryId: airport.countryId,
      countryName: airport.country?.name || '',
      latitude: Number(airport.latitude),
      longitude: Number(airport.longitude),
      isActive: airport.isActive,
      isInternational: airport.isInternational,
      type: airport.type,
    }));

    await this.meilisearchService.createIndex('airports');
    await this.meilisearchService.addDocuments('airports', documents);

    return {
      message: 'Airports synced to Meilisearch',
      count: documents.length,
    };
  }

  @Post('sync-countries')
  async syncCountries() {
    const countries = await this.countriesService.findAll();

    const documents = countries.map((country) => ({
      id: country.id.toString(),
      name: country.name,
      isoCode: country.isoCode,
      phoneCode: country.phoneCode,
      flag: country.flag,
    }));

    await this.meilisearchService.createIndex('countries');
    await this.meilisearchService.addDocuments('countries', documents);

    return {
      message: 'Countries synced to Meilisearch',
      count: documents.length,
    };
  }

  @Post('sync-states')
  async syncStates() {
    const states = await this.statesService.findAll();

    const documents = states.map((state) => ({
      id: state.id.toString(),
      name: state.name,
      countryId: state.countryId,
      countryName: state.country?.name || '',
      status: state.status,
    }));

    await this.meilisearchService.createIndex('states');
    await this.meilisearchService.addDocuments('states', documents);

    return {
      message: 'States synced to Meilisearch',
      count: documents.length,
    };
  }

  @Post('sync-all')
  async syncAll() {
    const results = await Promise.all([
      this.syncCountries(),
      this.syncStates(),
      this.syncCities(),
      this.syncAirports(),
    ]);

    return {
      message: 'All data synced to Meilisearch',
      results,
    };
  }

  @Get('cities')
  async searchCities(@Query('q') query: string) {
    return this.meilisearchService.search('cities', query, {
      limit: 20,
    });
  }

  @Get('airports')
  async searchAirports(@Query('q') query: string) {
    return this.meilisearchService.search('airports', query, {
      limit: 20,
    });
  }

  @Get('countries')
  async searchCountries(@Query('q') query: string) {
    return this.meilisearchService.search('countries', query, {
      limit: 20,
    });
  }

  @Get('states')
  async searchStates(@Query('q') query: string) {
    return this.meilisearchService.search('states', query, {
      limit: 20,
    });
  }

  @Get('indexes')
  async listIndexes() {
    return this.meilisearchService.listIndexes();
  }

  @Get('intelligent')
  async intelligentSearch(@Query('q') query: string) {
    if (!query) {
      return {
        error: 'Query parameter "q" is required',
        examples: [
          'capital de colombia',
          'capital de florida',
          'aeropuertos en bogota',
          'ciudad de medellin',
        ],
      };
    }

    return this.intelligentSearchService.search(query);
  }
}
