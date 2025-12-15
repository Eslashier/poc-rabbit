import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { MeiliSearch, Index } from 'meilisearch';

export interface Document {
  id: string;
  [key: string]: any;
}

@Injectable()
export class MeilisearchService implements OnModuleInit {
  private readonly logger = new Logger(MeilisearchService.name);
  private client: MeiliSearch;
  private readonly host = process.env.MEILI_HOST || 'http://localhost:7700';
  private readonly apiKey = process.env.MEILI_MASTER_KEY || 'masterKey123';

  async onModuleInit() {
    this.client = new MeiliSearch({
      host: this.host,
      apiKey: this.apiKey,
    });

    try {
      const health = await this.client.health();
      this.logger.log(`Meilisearch connected: ${JSON.stringify(health)}`);
    } catch (error) {
      this.logger.error('Failed to connect to Meilisearch', error);
    }
  }

  getClient(): MeiliSearch {
    return this.client;
  }

  async createIndex(indexName: string, primaryKey = 'id'): Promise<Index> {
    try {
      const task = await this.client.createIndex(indexName, { primaryKey });
      await this.client.waitForTask(task.taskUid);
      this.logger.log(`Index '${indexName}' created successfully`);
      return this.client.index(indexName);
    } catch (error) {
      this.logger.error(`Failed to create index '${indexName}'`, error);
      throw error;
    }
  }

  async getIndex(indexName: string): Promise<Index> {
    return this.client.index(indexName);
  }

  async addDocuments(
    indexName: string,
    documents: Document[],
  ): Promise<void> {
    try {
      const index = this.client.index(indexName);
      const task = await index.addDocuments(documents);
      await this.client.waitForTask(task.taskUid);
      this.logger.log(
        `Added ${documents.length} documents to index '${indexName}'`,
      );
    } catch (error) {
      this.logger.error(`Failed to add documents to index '${indexName}'`, error);
      throw error;
    }
  }

  async search(
    indexName: string,
    query: string,
    options?: any,
  ): Promise<any> {
    try {
      const index = this.client.index(indexName);
      const results = await index.search(query, options);
      this.logger.log(
        `Search query '${query}' in index '${indexName}' returned ${results.hits.length} results`,
      );
      return results;
    } catch (error) {
      this.logger.error(`Failed to search in index '${indexName}'`, error);
      throw error;
    }
  }

  async updateDocuments(
    indexName: string,
    documents: Document[],
  ): Promise<void> {
    try {
      const index = this.client.index(indexName);
      const task = await index.updateDocuments(documents);
      await this.client.waitForTask(task.taskUid);
      this.logger.log(
        `Updated ${documents.length} documents in index '${indexName}'`,
      );
    } catch (error) {
      this.logger.error(`Failed to update documents in index '${indexName}'`, error);
      throw error;
    }
  }

  async deleteDocument(indexName: string, documentId: string): Promise<void> {
    try {
      const index = this.client.index(indexName);
      const task = await index.deleteDocument(documentId);
      await this.client.waitForTask(task.taskUid);
      this.logger.log(
        `Deleted document '${documentId}' from index '${indexName}'`,
      );
    } catch (error) {
      this.logger.error(`Failed to delete document from index '${indexName}'`, error);
      throw error;
    }
  }

  async deleteIndex(indexName: string): Promise<void> {
    try {
      const task = await this.client.deleteIndex(indexName);
      await this.client.waitForTask(task.taskUid);
      this.logger.log(`Deleted index '${indexName}'`);
    } catch (error) {
      this.logger.error(`Failed to delete index '${indexName}'`, error);
      throw error;
    }
  }

  async listIndexes(): Promise<any> {
    try {
      const indexes = await this.client.getIndexes();
      return indexes;
    } catch (error) {
      this.logger.error('Failed to list indexes', error);
      throw error;
    }
  }
}
