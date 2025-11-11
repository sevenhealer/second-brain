import Groq from 'groq-sdk';
import { env } from '../config/env.js';

/**
 * Groq AI Service for Second Brain
 * Uses FREE Groq API with ultra-fast inference
 */
export class GroqAIService {
  private groq: Groq;

  constructor() {
    this.groq = new Groq({ apiKey: env.GROQ_API_KEY });
  }

  /**
   * Answer questions based on saved content
   */
  async queryContent(
    query: string,
    contents: Array<{ title: string; description?: string; link: string; tags: string[] }>
  ): Promise<string> {
    try {
      if (contents.length === 0) {
        return "You haven't saved any content yet. Start building your second brain!";
      }

      // Build context from user's content
      const context = contents
        .slice(0, 15) // Can handle more items than before!
        .map((c, i) => {
          const desc = c.description ? `\nDescription: ${c.description}` : '';
          const tags = c.tags.length > 0 ? `\nTags: ${c.tags.join(', ')}` : '';
          return `[${i + 1}] ${c.title}${desc}${tags}\nLink: ${c.link}`;
        })
        .join('\n\n');

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a helpful AI assistant for a second brain knowledge management system. Answer questions based on the user's saved content. Be concise and reference specific items when relevant."
          },
          {
            role: "user",
            content: `Based on my saved content:\n\n${context}\n\nQuestion: ${query}\n\nProvide a helpful answer based on the content above.`
          }
        ],
        model: "llama-3.3-70b-versatile", // Free, powerful, fast
        temperature: 0.7,
        max_tokens: 500,
      });

      return completion.choices[0]?.message?.content || 'No response generated';
    } catch (error: any) {
      console.error('Error querying content:', error);
      
      if (error.message?.includes('rate limit')) {
        return 'Rate limit reached. Please try again in a moment.';
      }
      
      throw new Error('Failed to generate response');
    }
  }

  /**
   * Extract tags from content
   */
  async extractTags(content: string, maxTags: number = 5): Promise<string[]> {
    try {
      const truncatedContent = content.slice(0, 1000);

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: `Extract ${maxTags} relevant tags from this content. Return ONLY the tags as a comma-separated list in lowercase with hyphens (e.g., "web-development, react, tutorial").\n\nContent: ${truncatedContent}\n\nTags:`
          }
        ],
        model: "llama-3.1-8b-instant", // Faster model for simple tasks
        temperature: 0.3,
        max_tokens: 50,
      });

      const text = completion.choices[0]?.message?.content || '';
      
      // Parse and clean tags
      const tags = text
        .split(',')
        .map(tag => tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'))
        .filter(tag => tag.length >= 2 && tag.length <= 30)
        .slice(0, maxTags);

      return tags.length > 0 ? tags : ['general', 'content'];
    } catch (error: any) {
      console.error('Error extracting tags:', error);
      return this.fallbackTags(content, maxTags);
    }
  }

  /**
   * Summarize content
   */
  async summarizeContent(content: string, maxLength: number = 150): Promise<string> {
    try {
      const truncatedContent = content.slice(0, 2000);

      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: `Summarize this content in 2-3 concise sentences (max ${maxLength} words):\n\n${truncatedContent}`
          }
        ],
        model: "llama-3.1-8b-instant",
        temperature: 0.5,
        max_tokens: 200,
      });

      return completion.choices[0]?.message?.content || 'Summary not available';
    } catch (error: any) {
      console.error('Error summarizing content:', error);
      throw new Error('Failed to summarize content');
    }
  }

  /**
   * Generate smart suggestions for content
   */
  async generateContentSuggestions(url: string, title: string): Promise<{
    tags: string[];
    description: string;
    estimatedReadingTime: number;
  }> {
    try {
      const completion = await this.groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: `For this content, provide:
1. 5 relevant tags (comma-separated, lowercase with hyphens)
2. A 1-sentence description (max 100 chars)
3. Estimated reading time in minutes

Title: ${title}
URL: ${url}

Format your response as:
Tags: tag1, tag2, tag3
Description: your description here
Reading Time: X minutes`
          }
        ],
        model: "llama-3.1-8b-instant",
        temperature: 0.5,
        max_tokens: 150,
      });

      const response = completion.choices[0]?.message?.content || '';
      
      // Parse response
      const tagsMatch = response.match(/Tags:\s*(.+)/i);
      const descMatch = response.match(/Description:\s*(.+)/i);
      const timeMatch = response.match(/Reading Time:\s*(\d+)/i);

      const tags = tagsMatch 
        ? tagsMatch[1].split(',').map(t => t.trim().toLowerCase()).slice(0, 5)
        : this.fallbackTags(title, 5);
      
      const description = descMatch 
        ? descMatch[1].trim().slice(0, 100)
        : title.slice(0, 100);
      
      const estimatedReadingTime = timeMatch 
        ? parseInt(timeMatch[1])
        : this.estimateReadingTime(url, title);

      return {
        tags,
        description,
        estimatedReadingTime,
      };
    } catch (error) {
      console.error('Error generating suggestions:', error);
      
      return {
        tags: this.fallbackTags(title, 5),
        description: title.slice(0, 100),
        estimatedReadingTime: this.estimateReadingTime(url, title),
      };
    }
  }

  // Helper methods (keep these from Hugging Face service)

  private fallbackTags(content: string, maxTags: number): string[] {
    const lowerContent = content.toLowerCase();
    
    const techKeywords = [
      'react', 'vue', 'angular', 'svelte', 'nextjs',
      'javascript', 'typescript', 'python', 'java', 'golang',
      'nodejs', 'express', 'django', 'flask',
      'mongodb', 'postgresql', 'mysql', 'redis',
      'docker', 'kubernetes', 'aws',
      'machine-learning', 'ai', 'data-science',
      'web-development', 'mobile', 'api',
      'tutorial', 'guide', 'documentation',
      'frontend', 'backend', 'fullstack',
    ];
    
    const foundTags = techKeywords
      .filter(keyword => lowerContent.includes(keyword))
      .slice(0, maxTags);
    
    if (foundTags.length < maxTags) {
      if (lowerContent.includes('youtube')) foundTags.push('video');
      if (lowerContent.includes('github')) foundTags.push('code');
      if (lowerContent.includes('stackoverflow')) foundTags.push('qa');
      if (lowerContent.includes('medium')) foundTags.push('article');
    }
    
    return foundTags.length > 0 ? foundTags : ['general', 'content'];
  }

  private estimateReadingTime(url: string, title: string): number {
    const lowerUrl = url.toLowerCase();
    const lowerTitle = title.toLowerCase();

    if (lowerUrl.includes('youtube') || lowerTitle.includes('video')) return 15;
    if (lowerUrl.includes('twitter') || lowerUrl.includes('tweet')) return 1;
    if (lowerTitle.includes('complete guide')) return 30;
    if (lowerUrl.includes('docs')) return 20;
    return 10;
  }
}

// Export singleton instance
export const groqAI = new GroqAIService();
