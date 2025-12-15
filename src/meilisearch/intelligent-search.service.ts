import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeilisearchService } from './meilisearch.service';
import { CitiesService } from '../cities/cities.service';
import { StatesService } from '../states/states.service';

interface SearchIntent {
  type: 'capital' | 'city' | 'state' | 'airport' | 'unknown';
  location?: string;
  locationType?: 'country' | 'state';
}

@Injectable()
export class IntelligentSearchService {
  private readonly logger = new Logger(IntelligentSearchService.name);
  private readonly ollamaUrl: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly meilisearchService: MeilisearchService,
    private readonly citiesService: CitiesService,
    private readonly statesService: StatesService,
  ) {
    this.ollamaUrl = this.configService.get<string>('OLLAMA_URL', 'http://localhost:11434');
  }

  async search(query: string): Promise<any> {
    this.logger.log(`Intelligent search query: ${query}`);

    // Analyze query intent using LLM
    const intent = await this.analyzeQueryIntent(query);
    this.logger.log(`Detected intent: ${JSON.stringify(intent)}`);

    // Execute search based on intent
    return this.executeSearch(intent, query);
  }

  private async analyzeQueryIntent(query: string): Promise<SearchIntent> {
    try {
      const prompt = `Analyze this search query and extract the intent. Query: "${query}"

Instructions:
- If asking for a capital city, respond with: CAPITAL|<country or state name>|<country or state>
- If asking for a city, respond with: CITY|<city name>
- If asking for a state, respond with: STATE|<state name>
- If asking for an airport, respond with: AIRPORT|<airport name or code>

Examples:
"capital de colombia" -> CAPITAL|colombia|country
"capital de florida" -> CAPITAL|florida|state
"aeropuertos en bogota" -> AIRPORT|bogota
"ciudad de medellin" -> CITY|medellin

Response (only one line):`;

      const response = await fetch(`${this.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama3.2',
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.1,
            top_p: 0.9,
          },
        }),
      });

      if (!response.ok) {
        this.logger.error(`Ollama API error: ${response.statusText}`);
        return this.fallbackIntent(query);
      }

      const data = await response.json();
      const generatedText = data.response || '';

      this.logger.debug(`LLM response: ${generatedText}`);

      return this.parseIntent(generatedText, query);
    } catch (error) {
      this.logger.error(`Error calling LLM: ${error.message}`);
      return this.fallbackIntent(query);
    }
  }

  private parseIntent(llmResponse: string, originalQuery: string): SearchIntent {
    // Extract only the response part (after the prompt)
    const lines = llmResponse.split('\n');
    const responseLine = lines[lines.length - 1].trim();

    if (responseLine.startsWith('CAPITAL|')) {
      const parts = responseLine.split('|');
      return {
        type: 'capital',
        location: parts[1]?.toLowerCase(),
        locationType: parts[2] as 'country' | 'state',
      };
    } else if (responseLine.startsWith('CITY|')) {
      const parts = responseLine.split('|');
      return {
        type: 'city',
        location: parts[1]?.toLowerCase(),
      };
    } else if (responseLine.startsWith('STATE|')) {
      const parts = responseLine.split('|');
      return {
        type: 'state',
        location: parts[1]?.toLowerCase(),
      };
    } else if (responseLine.startsWith('AIRPORT|')) {
      const parts = responseLine.split('|');
      return {
        type: 'airport',
        location: parts[1]?.toLowerCase(),
      };
    }

    return this.fallbackIntent(originalQuery);
  }

  private fallbackIntent(query: string): SearchIntent {
    const lowerQuery = query.toLowerCase();

    // Simple pattern matching fallback
    if (lowerQuery.includes('capital')) {
      const location = lowerQuery
        .replace(/capital\s+(de|of)\s+/i, '')
        .trim();

      // Check if it's a common state or country
      const isState = ['florida', 'california', 'texas', 'cundinamarca', 'antioquia'].some(
        (s) => lowerQuery.includes(s),
      );

      return {
        type: 'capital',
        location,
        locationType: isState ? 'state' : 'country',
      };
    }

    if (lowerQuery.includes('aeropuerto') || lowerQuery.includes('airport')) {
      return { type: 'airport', location: lowerQuery };
    }

    if (lowerQuery.includes('estado') || lowerQuery.includes('state') || lowerQuery.includes('departamento')) {
      return { type: 'state', location: lowerQuery };
    }

    return { type: 'city', location: lowerQuery };
  }

  private async executeSearch(intent: SearchIntent, originalQuery: string): Promise<any> {
    switch (intent.type) {
      case 'capital':
        return this.searchCapital(intent.location, intent.locationType);

      case 'city':
        return this.searchCity(intent.location || originalQuery);

      case 'state':
        return this.searchState(intent.location || originalQuery);

      case 'airport':
        return this.searchAirport(intent.location || originalQuery);

      default:
        // Fallback to general city search
        return this.meilisearchService.search('cities', originalQuery, 10);
    }
  }

  private async searchCapital(location: string, locationType: 'country' | 'state') {
    this.logger.log(`Searching capital of ${locationType}: ${location}`);

    if (locationType === 'country') {
      // Search for the country first
      const countries = await this.meilisearchService.search('countries', location, 5);

      if (!countries.hits || countries.hits.length === 0) {
        return { hits: [], message: `Country not found: ${location}` };
      }

      const country = countries.hits[0];
      this.logger.log(`Found country: ${country.name} (ID: ${country.id})`);

      // Search for cities that are capitals in this country
      const cities = await this.citiesService.findByCountry(country.id);
      const capitals = cities.filter((city) =>
        city.name.toLowerCase().includes('capital')
      );

      if (capitals.length > 0) {
        return { hits: capitals, country: country.name };
      }

      // If no explicit capital found, search for common capital names
      const capitalSearchTerms = this.getCapitalSearchTerms(country.name);
      for (const term of capitalSearchTerms) {
        const results = await this.meilisearchService.search('cities', term, 20);
        this.logger.log(`Searching for capital with term: ${term}, found ${results.hits?.length || 0} results`);

        const matchingCities = results.hits.filter((city: any) => {
          const cityCountryId = city.countryId || city.state?.countryId;
          this.logger.debug(`City: ${city.name}, cityCountryId: ${cityCountryId}, targetCountryId: ${country.id}`);
          return cityCountryId === country.id || String(cityCountryId) === String(country.id);
        });

        if (matchingCities.length > 0) {
          this.logger.log(`Found ${matchingCities.length} matching cities for capital`);
          return { hits: matchingCities, country: country.name };
        }
      }

      this.logger.log(`No capital found, returning first 5 cities from country`);
      return { hits: cities.slice(0, 5), message: `Showing cities from ${country.name}. Capital not explicitly marked.` };
    } else {
      // Search for the state first
      const states = await this.meilisearchService.search('states', location, 5);

      if (!states.hits || states.hits.length === 0) {
        return { hits: [], message: `State not found: ${location}` };
      }

      const state = states.hits[0];
      this.logger.log(`Found state: ${state.name} (ID: ${state.id})`);

      // Search for cities that are capitals in this state
      const cities = await this.citiesService.findByState(state.id);
      const capitals = cities.filter((city) =>
        city.name.toLowerCase().includes('capital')
      );

      if (capitals.length > 0) {
        return { hits: capitals, state: state.name };
      }

      return { hits: cities.slice(0, 5), message: `Showing cities from ${state.name}. Capital not explicitly marked.` };
    }
  }

  private getCapitalSearchTerms(countryName: string): string[] {
    const capitals: Record<string, string[]> = {
      colombia: ['bogota', 'bogotá', 'santa fe de bogota'],
      'united states': ['washington'],
      mexico: ['ciudad de mexico', 'mexico city'],
      argentina: ['buenos aires'],
      brazil: ['brasilia', 'brasília'],
      chile: ['santiago'],
      peru: ['lima'],
      venezuela: ['caracas'],
    };

    return capitals[countryName.toLowerCase()] || [];
  }

  private async searchCity(query: string) {
    return this.meilisearchService.search('cities', query, 10);
  }

  private async searchState(query: string) {
    return this.meilisearchService.search('states', query, 10);
  }

  private async searchAirport(query: string) {
    return this.meilisearchService.search('airports', query, 10);
  }
}
