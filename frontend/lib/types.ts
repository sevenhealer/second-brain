export interface User {
  id: string
  username: string
  email: string
  avatar?: string
}

export interface AuthResponse {
  success: boolean
  message: string
    token: string
    user: User
}

export interface SignupResponse {
  success: boolean
  message: string
  data: {
    userId: string
    username: string
  }
}

export interface URLMetadata {
  title: string
  description: string
  image: string
  embedType: "youtube" | "twitter" | "reddit" | "github" | "generic"
  embedUrl: string
  embedHtml?: string
  platform: string
}

export interface MetadataResponse {
  success: boolean
  data: URLMetadata
}

export interface Content {
  _id: string
  title: string
  link: string
  tags: string[]
  description?: string
  priority?: "low" | "medium" | "high"
  status?: "to-read" | "reading" | "completed"
  readingTime?: number
  metadata?: URLMetadata
  platform?: "youtube" | "twitter" | "reddit" | "github" | "medium" | "other"
  type?:
    | "article"
    | "video"
    | "bookmark"
    | "note"
    | "research-paper"
    | "tweet"
    | "reddit"
    | "podcast"
    | "code-snippet"
    | "image"
    | "document"
    | "course"
  userId?: string
  createdAt: string
  updatedAt: string
}

export interface ContentResponse {
  success: boolean
  message: string
  data: Content
}

export interface ContentsResponse {
  success: boolean
  data: {
    contents: Content[]
    count: number
  }
}

export interface DeleteContentResponse {
  success: boolean
  message: string
}

export interface ShareResponse {
  success: boolean
  message: string
  data: {
    hash: string
    shareUrl: string
  }
}

export interface SharedBrainResponse {
  success: boolean
  data: {
    username: string
    contents: Content[]
    sharedAt: string
  }
}

export interface Tag {
  tag: string
  count: number
  color?: string
}

export interface TagsResponse {
  success: boolean
  message: string
  data: {
    suggestedTags: string[]
  }
}

export interface SearchResult {
  _id: string
  title: string
  link: string
  tags: string[]
  type: string
  similarityScore: number
}

export interface SemanticSearchResponse {
  success: boolean
  message: string
  data: {
    query: string
    results: SearchResult[]
  }
}

export interface AskAIResponse {
  success: boolean
  message: string
  data: {
    question: string
    answer: string
  }
}

export interface ContentSuggestions {
  tags: string[]
  description: string
  estimatedReadingTime: number
}

export interface SuggestionsResponse {
  success: boolean
  message: string
  data: ContentSuggestions
}

export interface BatchEmbeddingsResponse {
  success: boolean
  message: string
  data: {
    total: number
    processed: number
  }
}

export interface SearchFilters {
  query: string
  type?: string
  tags: string[]
  priority: string[]
  status: string[]
  platform: string[]
  dateFrom?: Date
  dateTo?: Date
  sortBy: "relevance" | "date" | "title"
  order: "asc" | "desc"
}

export interface SearchPagination {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface SearchResponse {
  success: boolean
  data: {
    contents: Content[]
    pagination: SearchPagination
    filters: SearchFilters
    sort: {
      field: string
      order: string
    }
  }
}

export interface SearchSuggestionsResponse {
  success: boolean
  data: {
    suggestions: {
      titles: string[]
      tags: string[]
    }
  }
}

export interface PopularTagsResponse {
  success: boolean
  data: {
    tags: Tag[]
  }
}
