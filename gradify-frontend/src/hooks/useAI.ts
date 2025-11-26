import { useState, useCallback, useEffect } from 'react';
import AIService from '../services/aiService';
import type { AISuggestion } from '../services/aiService';

// Hook for managing AI suggestions
export const useAISuggestions = (params?: {
  type?: string;
  status?: string;
  limit?: number;
  autoRefresh?: boolean;
}) => {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await AIService.getAISuggestions(params);
      setSuggestions(response.suggestions);
      setTotal(response.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch suggestions');
    } finally {
      setLoading(false);
    }
  }, [params]);

  const updateSuggestion = useCallback(async (
    suggestionId: string,
    updates: {
      status?: string;
      user_feedback?: string;
      rating?: number;
    }
  ) => {
    try {
      await AIService.updateSuggestionStatus(suggestionId, updates);
      // Refresh suggestions after update
      await fetchSuggestions();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update suggestion');
      return false;
    }
  }, [fetchSuggestions]);

  const acceptSuggestion = useCallback(async (suggestionId: string, feedback?: string) => {
    return updateSuggestion(suggestionId, { status: 'accepted', user_feedback: feedback });
  }, [updateSuggestion]);

  const rejectSuggestion = useCallback(async (suggestionId: string, feedback?: string) => {
    return updateSuggestion(suggestionId, { status: 'rejected', user_feedback: feedback });
  }, [updateSuggestion]);

  const rateSuggestion = useCallback(async (suggestionId: string, rating: number, feedback?: string) => {
    return updateSuggestion(suggestionId, { rating, user_feedback: feedback });
  }, [updateSuggestion]);

  useEffect(() => {
    fetchSuggestions();

    // Auto-refresh if enabled
    let interval: ReturnType<typeof setInterval> | null = null;
    if (params?.autoRefresh) {
      interval = setInterval(fetchSuggestions, 300000); // Refresh every 5 minutes
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [fetchSuggestions, params?.autoRefresh]);

  return {
    suggestions,
    loading,
    error,
    total,
    refresh: fetchSuggestions,
    acceptSuggestion,
    rejectSuggestion,
    rateSuggestion,
    updateSuggestion,
  };
};

// Hook for research analysis
export const useResearchAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAnalysis, setLastAnalysis] = useState<any>(null);

  const analyzePaper = useCallback(async (content: string, metadata?: Record<string, any>) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.analyzeResearchPaperContent(content, metadata);
      setLastAnalysis(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze paper';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const getResearchSuggestions = useCallback(async (userProfile: Record<string, any>) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.generateResearchTopicSuggestions(userProfile);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get research suggestions';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const findCollaborations = useCallback(async (
    userProfile: Record<string, any>,
    researchInterests: string[]
  ) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.findCollaborationOpportunities({
        user_profile: userProfile,
        research_interests: researchInterests,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to find collaborations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    lastAnalysis,
    analyzePaper,
    getResearchSuggestions,
    findCollaborations,
  };
};

// Hook for project analysis
export const useProjectAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAnalysis, setLastAnalysis] = useState<any>(null);

  const analyzeRepository = useCallback(async (repoUrl: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.analyzeGitHubRepository(repoUrl);
      setLastAnalysis(result);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze repository';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const getProjectRecommendations = useCallback(async (
    skills: string[],
    goals: string[],
    experienceLevel?: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.generateProjectRecommendationsForUser(
        skills,
        goals,
        experienceLevel
      );
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get project recommendations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const analyzeUserProjects = useCallback(async (username: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.analyzeUserProjects(username);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze user projects';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    lastAnalysis,
    analyzeRepository,
    getProjectRecommendations,
    analyzeUserProjects,
  };
};

// Hook for AI-powered insights
export const useAIInsights = (userProfile?: Record<string, any>) => {
  const [insights, setInsights] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshInsights = useCallback(async () => {
    if (!userProfile) return;

    setLoading(true);
    setError(null);
    try {
      const [personalizedInsights, academicAnalytics] = await Promise.all([
        AIService.getPersonalizedInsights(userProfile),
        AIService.getAcademicAnalytics(userProfile),
      ]);

      setInsights(personalizedInsights);
      setAnalytics(academicAnalytics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch AI insights');
    } finally {
      setLoading(false);
    }
  }, [userProfile]);

  useEffect(() => {
    if (userProfile) {
      refreshInsights();
    }
  }, [userProfile, refreshInsights]);

  return {
    insights,
    analytics,
    loading,
    error,
    refresh: refreshInsights,
  };
};

// Hook for text analysis
export const useTextAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeText = useCallback(async (text: string, analysisType: string = 'general') => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.analyzeText(text, analysisType);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze text';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const generateEmbedding = useCallback(async (text: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.generateEmbedding({ text });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate embedding';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const similaritySearch = useCallback(async (
    queryEmbedding: number[],
    entityType: string,
    limit?: number
  ) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.similaritySearch({
        query_embedding: queryEmbedding,
        entity_type: entityType,
        limit,
      });
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to perform similarity search';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    analyzeText,
    generateEmbedding,
    similaritySearch,
  };
};

// Hook for academic search
export const useAcademicSearch = () => {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchPapers = useCallback(async (query: string, limit: number = 20) => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.searchPapers(query, limit);
      setResults(result.papers);
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search papers';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return {
    results,
    loading,
    error,
    searchPapers,
    clearResults,
  };
};

// Hook for trending data
export const useTrendingData = () => {
  const [technologies, setTechnologies] = useState<any>(null);
  const [researchTrends, setResearchTrends] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrendingTechnologies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.getTrendingTechnologies();
      setTechnologies(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch trending technologies');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchResearchTrends = useCallback(async (field: string = 'Computer Science') => {
    setLoading(true);
    setError(null);
    try {
      const result = await AIService.getResearchTrends(field);
      setResearchTrends(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch research trends');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshTrends = useCallback(async (field?: string) => {
    await Promise.all([
      fetchTrendingTechnologies(),
      fetchResearchTrends(field),
    ]);
  }, [fetchTrendingTechnologies, fetchResearchTrends]);

  useEffect(() => {
    refreshTrends();
  }, []);

  return {
    technologies,
    researchTrends,
    loading,
    error,
    refreshTrends,
    fetchTrendingTechnologies,
    fetchResearchTrends,
  };
};

export default {
  useAISuggestions,
  useResearchAnalysis,
  useProjectAnalysis,
  useAIInsights,
  useTextAnalysis,
  useAcademicSearch,
  useTrendingData,
};
