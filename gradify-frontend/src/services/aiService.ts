import api from './api';

// API request helper
async function apiRequest<T>(endpoint: string, options?: {
  method?: string;
  body?: string;
  headers?: Record<string, string>;
}): Promise<T> {
  const response = await api.request({
    url: endpoint,
    method: options?.method || 'GET',
    data: options?.body ? JSON.parse(options.body) : undefined,
    headers: options?.headers,
  });
  return response.data;
}

export interface ResearchAnalysisRequest {
  paper_content: string;
  metadata?: Record<string, any>;
}

export interface ResearchSuggestionRequest {
  user_profile: Record<string, any>;
  research_history: Record<string, any>[];
}

export interface ProjectAnalysisRequest {
  github_url: string;
}

export interface ProjectRecommendationRequest {
  user_skills: string[];
  learning_goals: string[];
  experience_level?: string;
}

export interface CollaborationRequest {
  user_profile: Record<string, any>;
  research_interests: string[];
}

export interface EmbeddingRequest {
  text: string;
}

export interface SimilarityRequest {
  query_embedding: number[];
  entity_type: string;
  limit?: number;
}

export interface AISuggestion {
  id: string;
  user_id: string;
  type: string;
  title: string;
  description: string;
  content: string;
  relevance_score: number;
  priority: string;
  category: string;
  confidence_score: number;
  status: string;
  user_feedback?: string;
  rating?: number;
  viewed_at?: string;
  acted_at?: string;
  created_at: string;
  updated_at: string;
}

export class AIService {
  // Research Analysis Methods
  static async analyzeResearchPaper(request: ResearchAnalysisRequest) {
    return apiRequest<{
      analysis: any;
      suggestion_id: string;
    }>('/ai/research/analyze-paper', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static async getResearchSuggestions(request: ResearchSuggestionRequest) {
    return apiRequest<{
      suggestions: any[];
    }>('/ai/research/suggestions', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static async getResearchTrends(field: string = 'Computer Science') {
    return apiRequest<any>(`/ai/research/trends?field=${encodeURIComponent(field)}`);
  }

  static async findCollaborationOpportunities(request: CollaborationRequest) {
    return apiRequest<{
      opportunities: any[];
    }>('/ai/research/collaborations', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Project Analysis Methods
  static async analyzeRepository(request: ProjectAnalysisRequest) {
    return apiRequest<{
      analysis: any;
      suggestion_id: string;
    }>('/ai/projects/analyze-repository', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static async getProjectRecommendations(request: ProjectRecommendationRequest) {
    return apiRequest<{
      recommendations: any[];
    }>('/ai/projects/recommendations', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static async getTrendingTechnologies() {
    return apiRequest<any>('/ai/projects/trending-technologies');
  }

  static async analyzeUserProjects(username: string) {
    return apiRequest<any>(`/ai/projects/analyze-user/${encodeURIComponent(username)}`);
  }

  // Embedding and Similarity Methods
  static async generateEmbedding(request: EmbeddingRequest) {
    return apiRequest<{
      embedding: number[];
      dimension: number;
    }>('/ai/embeddings/generate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  static async similaritySearch(request: SimilarityRequest) {
    return apiRequest<{
      results: any[];
    }>('/ai/embeddings/similarity-search', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Academic Data Methods
  static async searchPapers(query: string, limit: number = 20) {
    return apiRequest<{
      papers: any[];
    }>(`/ai/academic/search-papers?query=${encodeURIComponent(query)}&limit=${limit}`);
  }

  // AI Suggestions Management
  static async getAISuggestions(params?: {
    type?: string;
    status?: string;
    limit?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.append('type', params.type);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    const queryString = searchParams.toString();
    const url = `/ai/suggestions${queryString ? `?${queryString}` : ''}`;

    return apiRequest<{
      suggestions: AISuggestion[];
      total: number;
    }>(url);
  }

  static async updateSuggestionStatus(
    suggestionId: string,
    updates: {
      status?: string;
      user_feedback?: string;
      rating?: number;
    }
  ) {
    return apiRequest<{
      message: string;
    }>(`/ai/suggestions/${suggestionId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // Utility Methods
  static async analyzeText(text: string, analysisType: string = 'general') {
    return apiRequest<{
      analysis: any;
    }>(`/ai/utils/analyze-text?text=${encodeURIComponent(text)}&analysis_type=${analysisType}`, {
      method: 'POST',
    });
  }

  // Research Helper Methods
  static async generateResearchTopicSuggestions(userProfile: Record<string, any>) {
    // Get user's research history from other services
    const researchHistory: Record<string, any>[] = []; // This would be fetched from research papers

    return this.getResearchSuggestions({
      user_profile: userProfile,
      research_history: researchHistory,
    });
  }

  static async generateProjectRecommendationsForUser(
    skills: string[],
    goals: string[],
    experienceLevel: string = 'intermediate'
  ) {
    return this.getProjectRecommendations({
      user_skills: skills,
      learning_goals: goals,
      experience_level: experienceLevel,
    });
  }

  // Content Analysis Helpers
  static async analyzeResearchPaperContent(content: string, metadata?: Record<string, any>) {
    return this.analyzeResearchPaper({
      paper_content: content,
      metadata,
    });
  }

  static async analyzeGitHubRepository(repoUrl: string) {
    return this.analyzeRepository({
      github_url: repoUrl,
    });
  }

  // Batch Operations
  static async batchAnalyzeRepositories(repoUrls: string[]) {
    const results = await Promise.allSettled(
      repoUrls.map(url => this.analyzeRepository({ github_url: url }))
    );

    return results.map((result, index) => ({
      url: repoUrls[index],
      success: result.status === 'fulfilled',
      data: result.status === 'fulfilled' ? result.value : null,
      error: result.status === 'rejected' ? result.reason : null,
    }));
  }

  static async batchGenerateEmbeddings(texts: string[]) {
    const results = await Promise.allSettled(
      texts.map(text => this.generateEmbedding({ text }))
    );

    return results.map((result, index) => ({
      text: texts[index],
      success: result.status === 'fulfilled',
      embedding: result.status === 'fulfilled' ? result.value.embedding : null,
      error: result.status === 'rejected' ? result.reason : null,
    }));
  }

  // AI Suggestion Helpers
  static async acceptSuggestion(suggestionId: string, feedback?: string) {
    return this.updateSuggestionStatus(suggestionId, {
      status: 'accepted',
      user_feedback: feedback,
    });
  }

  static async rejectSuggestion(suggestionId: string, feedback?: string) {
    return this.updateSuggestionStatus(suggestionId, {
      status: 'rejected',
      user_feedback: feedback,
    });
  }

  static async rateSuggestion(suggestionId: string, rating: number, feedback?: string) {
    return this.updateSuggestionStatus(suggestionId, {
      rating,
      user_feedback: feedback,
    });
  }

  // Advanced Analysis Methods
  static async getPersonalizedInsights(userProfile: Record<string, any>) {
    try {
      // Get multiple types of AI insights
      const [researchSuggestions, trendingTechnologies] = await Promise.all([
        this.generateResearchTopicSuggestions(userProfile),
        this.getTrendingTechnologies(),
      ]);

      return {
        research_suggestions: researchSuggestions.suggestions || [],
        trending_technologies: trendingTechnologies,
        insights_generated_at: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error getting personalized insights:', error);
      throw error;
    }
  }

  static async getAcademicAnalytics(userProfile: Record<string, any>) {
    try {
      // Combine research trends with collaboration opportunities
      const [trends, collaborations] = await Promise.all([
        this.getResearchTrends(userProfile.research_area || 'Computer Science'),
        this.findCollaborationOpportunities({
          user_profile: userProfile,
          research_interests: userProfile.research_interests || [],
        }),
      ]);

      return {
        research_trends: trends,
        collaboration_opportunities: collaborations.opportunities || [],
        analytics_generated_at: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error getting academic analytics:', error);
      throw error;
    }
  }
}

export default AIService;
