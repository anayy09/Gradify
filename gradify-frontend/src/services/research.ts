import api from './api';
import type { ResearchPaper, CreateResearchPaperRequest, PaginatedResponse, ResearchStats } from '../types';

export interface ResearchPaperFilters {
  status?: string;
  venue_type?: string;
  research_area?: string;
  page?: number;
  limit?: number;
}

export const researchService = {
  async createPaper(paperData: CreateResearchPaperRequest): Promise<ResearchPaper> {
    const response = await api.post('/research/papers', paperData);
    return response.data;
  },

  async getPapers(filters?: ResearchPaperFilters): Promise<PaginatedResponse<ResearchPaper>> {
    const params = new URLSearchParams();
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.venue_type) params.append('venue_type', filters.venue_type);
    if (filters?.research_area) params.append('research_area', filters.research_area);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/research/papers?${params.toString()}`);
    return response.data;
  },

  async getPaper(id: string): Promise<ResearchPaper> {
    const response = await api.get(`/research/papers/${id}`);
    return response.data;
  },

  async updatePaper(id: string, paperData: Partial<CreateResearchPaperRequest>): Promise<ResearchPaper> {
    const response = await api.patch(`/research/papers/${id}`, paperData);
    return response.data;
  },

  async deletePaper(id: string): Promise<void> {
    await api.delete(`/research/papers/${id}`);
  },

  async getStats(): Promise<ResearchStats> {
    const response = await api.get('/research/stats');
    return response.data;
  }
};
