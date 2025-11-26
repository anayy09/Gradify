import { api } from './api';
import type { TimeSession, CreateTimeSessionRequest, UpdateTimeSessionRequest, TimeSessionStats } from '../types';

export const timeSessionService = {
  // Create a new time session
  async createTimeSession(data: CreateTimeSessionRequest): Promise<TimeSession> {
    const response = await api.post('/time-sessions', data);
    return response.data;
  },

  // Get time sessions with filtering and pagination
  async getTimeSessions(params?: {
    page?: number;
    limit?: number;
    task_type?: string;
    project_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<{
    sessions: TimeSession[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
  }> {
    const response = await api.get('/time-sessions', { params });
    return response.data;
  },

  // Get a specific time session
  async getTimeSession(id: string): Promise<TimeSession> {
    const response = await api.get(`/time-sessions/${id}`);
    return response.data;
  },

  // Update a time session
  async updateTimeSession(id: string, data: UpdateTimeSessionRequest): Promise<TimeSession> {
    const response = await api.patch(`/time-sessions/${id}`, data);
    return response.data;
  },

  // Delete a time session
  async deleteTimeSession(id: string): Promise<void> {
    await api.delete(`/time-sessions/${id}`);
  },

  // Stop an active time session
  async stopTimeSession(id: string): Promise<TimeSession> {
    const response = await api.post(`/time-sessions/${id}/stop`);
    return response.data;
  },

  // Get current active session
  async getActiveSession(): Promise<{ active_session: TimeSession | null }> {
    const response = await api.get('/time-sessions/active');
    return response.data;
  },

  // Get time tracking statistics
  async getTimeStats(period: 'week' | 'month' | 'year' = 'week'): Promise<TimeSessionStats> {
    const response = await api.get('/time-sessions/stats', {
      params: { period }
    });
    return response.data;
  },

  // Start a new timer (convenience method)
  async startTimer(data: {
    task_type: string;
    description?: string;
    project_id?: string;
    course_id?: string;
    assignment_id?: string;
    research_paper_id?: string;
    tags?: string[];
    notes?: string;
  }): Promise<TimeSession> {
    const sessionData: CreateTimeSessionRequest = {
      ...data,
      start_time: new Date().toISOString(),
    };
    return this.createTimeSession(sessionData);
  },

  // Common task types for time tracking
  getTaskTypes(): Array<{ value: string; label: string }> {
    return [
      { value: 'research', label: 'Research' },
      { value: 'coding', label: 'Coding/Development' },
      { value: 'writing', label: 'Writing' },
      { value: 'reading', label: 'Reading' },
      { value: 'meeting', label: 'Meeting' },
      { value: 'study', label: 'Study' },
      { value: 'assignment', label: 'Assignment Work' },
      { value: 'project', label: 'Project Work' },
      { value: 'review', label: 'Review/Analysis' },
      { value: 'planning', label: 'Planning' },
      { value: 'debugging', label: 'Debugging' },
      { value: 'other', label: 'Other' },
    ];
  },

  // Format duration from minutes to readable format
  formatDuration(minutes: number): string {
    if (minutes < 60) {
      return `${Math.round(minutes)}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);
    if (remainingMinutes === 0) {
      return `${hours}h`;
    }
    return `${hours}h ${remainingMinutes}m`;
  },

  // Calculate duration between start and end time
  calculateDuration(startTime: string, endTime: string): number {
    const start = new Date(startTime);
    const end = new Date(endTime);
    return Math.round((end.getTime() - start.getTime()) / (1000 * 60)); // minutes
  },

  // Get productivity rating labels
  getProductivityRatings(): Array<{ value: number; label: string; color: string }> {
    return [
      { value: 1, label: 'Very Low', color: 'red' },
      { value: 2, label: 'Low', color: 'orange' },
      { value: 3, label: 'Medium', color: 'yellow' },
      { value: 4, label: 'High', color: 'green' },
      { value: 5, label: 'Very High', color: 'blue' },
    ];
  },
};
