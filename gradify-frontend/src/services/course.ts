import api from './api';
import type { Course, CreateCourseRequest, PaginatedResponse, CourseStats } from '../types';

export interface CourseFilters {
  semester?: string;
  year?: string;
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const courseService = {
  async createCourse(courseData: CreateCourseRequest): Promise<Course> {
    const response = await api.post('/courses', courseData);
    return response.data;
  },

  async getCourses(filters?: CourseFilters): Promise<PaginatedResponse<Course>> {
    const params = new URLSearchParams();
    
    if (filters?.semester) params.append('semester', filters.semester);
    if (filters?.year) params.append('year', filters.year);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/courses?${params.toString()}`);
    return response.data;
  },

  async getCourse(id: string): Promise<Course> {
    const response = await api.get(`/courses/${id}`);
    return response.data;
  },

  async updateCourse(id: string, courseData: Partial<CreateCourseRequest>): Promise<Course> {
    const response = await api.patch(`/courses/${id}`, courseData);
    return response.data;
  },

  async deleteCourse(id: string): Promise<void> {
    await api.delete(`/courses/${id}`);
  },

  async getStats(): Promise<CourseStats> {
    const response = await api.get('/courses/stats');
    return response.data;
  },

  async getCoursesByStatus(): Promise<Record<string, Course[]>> {
    const response = await api.get('/courses/by-status');
    return response.data;
  }
};
