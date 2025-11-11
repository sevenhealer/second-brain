import axios from 'axios';
import * as cheerio from 'cheerio';

export interface URLMetadata {
  title: string;
  description: string;
  image: string;
  embedType: 'youtube' | 'twitter' | 'reddit' | 'github' | 'generic';
  embedUrl?: string;
  embedHtml?: string;
  platform: string;
}

export class MetadataService {
  /**
   * Fetch rich metadata from URL
   */
  async fetchMetadata(url: string): Promise<URLMetadata> {
    try {
      // Detect platform
      const embedType = this.detectPlatform(url);
      
      // Get oEmbed data if available
      const oEmbedData = await this.fetchOEmbed(url, embedType);
      
      if (oEmbedData) {
        return oEmbedData;
      }
      
      // Fallback: Scrape Open Graph tags
      return await this.scrapeMetaTags(url, embedType);
    } catch (error) {
      console.error('Error fetching metadata:', error);
      
      // Return minimal metadata
      return {
        title: url,
        description: '',
        image: '',
        embedType: 'generic',
        platform: 'web',
      };
    }
  }

  /**
   * Fetch oEmbed data (Twitter, YouTube, etc.)
   */
  private async fetchOEmbed(url: string, embedType: string): Promise<URLMetadata | null> {
    try {
      let oEmbedUrl = '';
      
      // oEmbed endpoints
      switch (embedType) {
        case 'youtube':
          oEmbedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`;
          break;
        case 'twitter':
          oEmbedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}`;
          break;
        case 'reddit':
          oEmbedUrl = `https://www.reddit.com/oembed?url=${encodeURIComponent(url)}`;
          break;
        default:
          return null;
      }
      
      const response = await axios.get(oEmbedUrl, { timeout: 5000 });
      const data = response.data;
      
      return {
        title: data.title || '',
        description: data.author_name || '',
        image: data.thumbnail_url || '',
        embedType: embedType as any,
        embedHtml: data.html || '',
        embedUrl: url,
        platform: embedType,
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Scrape Open Graph and meta tags
   */
  private async scrapeMetaTags(url: string, embedType: string): Promise<URLMetadata> {
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; SecondBrain/1.0)',
        },
      });
      
      const $ = cheerio.load(response.data);
      
      // Extract meta tags
      const title = 
        $('meta[property="og:title"]').attr('content') ||
        $('meta[name="twitter:title"]').attr('content') ||
        $('title').text() ||
        url;
      
      const description = 
        $('meta[property="og:description"]').attr('content') ||
        $('meta[name="twitter:description"]').attr('content') ||
        $('meta[name="description"]').attr('content') ||
        '';
      
      const image = 
        $('meta[property="og:image"]').attr('content') ||
        $('meta[name="twitter:image"]').attr('content') ||
        '';
      
      return {
        title,
        description,
        image,
        embedType: embedType as any,
        platform: embedType,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Detect platform from URL
   */
  private detectPlatform(url: string): 'youtube' | 'twitter' | 'reddit' | 'github' | 'generic' {
    const lowerUrl = url.toLowerCase();
    
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) {
      return 'youtube';
    }
    if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) {
      return 'twitter';
    }
    if (lowerUrl.includes('reddit.com')) {
      return 'reddit';
    }
    if (lowerUrl.includes('github.com')) {
      return 'github';
    }
    
    return 'generic';
  }

  /**
   * Extract YouTube video ID from URL
   */
  extractYouTubeId(url: string): string | null {
    const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  }

  /**
   * Extract Twitter/X tweet ID
   */
  extractTweetId(url: string): string | null {
    const regex = /(?:twitter\.com|x\.com)\/(?:#!\/)?(\w+)\/status(?:es)?\/(\d+)/;
    const match = url.match(regex);
    return match ? match[2] : null;
  }
}

export const metadataService = new MetadataService();
