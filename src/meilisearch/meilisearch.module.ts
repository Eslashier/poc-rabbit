import { Module } from '@nestjs/common';
import { MeilisearchService } from './meilisearch.service';
import { SearchController } from './search.controller';
import { IntelligentSearchService } from './intelligent-search.service';
import { CitiesModule } from '../cities/cities.module';
import { AirportsModule } from '../airports/airports.module';
import { CountriesModule } from '../countries/countries.module';
import { StatesModule } from '../states/states.module';

@Module({
  imports: [CitiesModule, AirportsModule, CountriesModule, StatesModule],
  providers: [MeilisearchService, IntelligentSearchService],
  controllers: [SearchController],
  exports: [MeilisearchService, IntelligentSearchService],
})
export class MeilisearchModule {}
