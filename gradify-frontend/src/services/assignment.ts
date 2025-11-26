import api from './api';
import type { Assignment, CreateAssignmentRequest, PaginatedResponse, AssignmentStats } from '../types';

export interface AssignmentFilters {
  status?: string;
  priority?: string;
  course_id?: string;
  search?: string;
  overdue?: boolean;
  upcoming?: number; // days
  page?: number;
  limit?: number;
}

export const assignmentService = {
  async createAssignment(assignmentData: CreateAssignmentRequest): Promise<Assignment> {
    const response = await api.post('/assignments', assignmentData);
    return response.data;
  },

  async getAssignments(filters?: AssignmentFilters): Promise<PaginatedResponse<Assignment>> {
    const params = new URLSearchParams();
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);
    if (filters?.course_id) params.append('course_id', filters.course_id);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.overdue) params.append('overdue', filters.overdue.toString());
    if (filters?.upcoming) params.append('upcoming', filters.upcoming.toString());
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/assignments?${params.toString()}`);
    return response.data;
  },

  async getAssignment(id: string): Promise<Assignment> {
    const response = await api.get(`/assignments/${id}`);
    return response.data;
  },

  async updateAssignment(id: string, assignmentData: Partial<CreateAssignmentRequest & {
    actual_hours?: number;
    status?: string;
    progress?: number;
    completion_date?: string;
    earned_points?: number;
    grade?: string;
    feedback?: string;
    submission_url?: string;
  }>): Promise<Assignment> {
    const response = await api.patch(`/assignments/${id}`, assignmentData);
    return response.data;
  },

  async deleteAssignment(id: string): Promise<void> {
    await api.delete(`/assignments/${id}`);
  },

  async getStats(): Promise<AssignmentStats> {
    const response = await api.get('/assignments/stats');
    return response.data;
  },

  async getAssignmentsByStatus(): Promise<Record<string, Assignment[]>> {
    const response = await api.get('/assignments/by-status');
    return response.data;
  }
};
