import { BaseScraper, ScraperResult } from './types';
import { KindleScraper } from './kindle-scraper';
import { ReadwiseScraper } from './readwise-scraper';

export class ScraperManager {
  private scrapers: BaseScraper[] = [];

  constructor() {
    // Register all available scrapers
    this.registerScraper(new KindleScraper());
    this.registerScraper(new ReadwiseScraper());
  }

  registerScraper(scraper: BaseScraper): void {
    this.scrapers.push(scraper);
  }

  async getAvailableScrapers(url: string): Promise<BaseScraper[]> {
    return this.scrapers.filter(scraper => scraper.canHandle(url));
  }

  async getBestScraper(url: string): Promise<BaseScraper | null> {
    const availableScrapers = await this.getAvailableScrapers(url);
    return availableScrapers.length > 0 ? availableScrapers[0] : null;
  }

  async scrape(url: string): Promise<ScraperResult> {
    const scraper = await this.getBestScraper(url);
    
    if (!scraper) {
      return {
        success: false,
        error: 'No suitable scraper found for this page'
      };
    }

    try {
      return await scraper.scrape();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Scraping failed'
      };
    }
  }

  getScrapers(): BaseScraper[] {
    return [...this.scrapers];
  }
} 