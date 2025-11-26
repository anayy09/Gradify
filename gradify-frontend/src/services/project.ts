import { api } from './api';

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: 'personal' | 'academic' | 'research' | 'work' | 'open_source';
  status: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  tech_stack: string[];
  languages: string[];
  frameworks: string[];
  databases: string[];
  deployment_platforms: string[];
  github_url?: string;
  live_url?: string;
  documentation_url?: string;
  is_public: boolean;
  license?: string;
  last_commit_date?: string;
  commit_count: number;
  stars: number;
  forks: number;
  contributors: string[];
  complexity_score?: number;
  skill_level?: 'beginner' | 'intermediate' | 'advanced';
  technology_trend?: 'emerging' | 'stable' | 'declining';
  learning_value?: number;
  start_date?: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  estimated_hours?: number;
  actual_hours: number;
  tags: string[];
  notes?: string;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  due_date?: string;
  completed_date?: string;
  estimated_hours?: number;
  actual_hours: number;
  dependencies: string[];
  blocked_by: string[];
  created_at: string;
  updated_at: string;
}

export interface ProjectStats {
  total_projects: number;
  active_projects: number;
  completed_projects: number;
  projects_by_category: Record<string, number>;
  projects_by_status: Record<string, number>;
  total_commits: number;
  total_stars: number;
  top_technologies: TechnologyUsage[];
  average_complexity: number;
  projects_this_month: number;
  completion_rate: number;
  upcoming_milestones: ProjectMilestone[];
}

export interface TechnologyUsage {
  technology: string;
  count: number;
  percentage: number;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  category: 'personal' | 'academic' | 'research' | 'work' | 'open_source';
  status?: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  tech_stack?: string[];
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  deployment_platforms?: string[];
  github_url?: string;
  live_url?: string;
  documentation_url?: string;
  is_public?: boolean;
  license?: string;
  start_date?: string;
  target_completion_date?: string;
  estimated_hours?: number;
  tags?: string[];
  notes?: string;
  is_featured?: boolean;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  category?: 'personal' | 'academic' | 'research' | 'work' | 'open_source';
  status?: 'planning' | 'active' | 'completed' | 'on_hold' | 'cancelled';
  tech_stack?: string[];
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  deployment_platforms?: string[];
  github_url?: string;
  live_url?: string;
  documentation_url?: string;
  is_public?: boolean;
  license?: string;
  start_date?: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  tags?: string[];
  notes?: string;
  is_featured?: boolean;
}

export interface ProjectFilters {
  category?: string;
  status?: string;
  technology?: string;
  skill_level?: string;
  is_featured?: boolean;
  search?: string;
  sort_by?: 'name' | 'created_at' | 'updated_at' | 'complexity_score' | 'stars';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateMilestoneRequest {
  title: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  due_date?: string;
  estimated_hours?: number;
  dependencies?: string[];
}

export interface UpdateMilestoneRequest {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  due_date?: string;
  completed_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  dependencies?: string[];
}

export interface ProjectsResponse {
  projects: Project[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface RepositoryAnalysis {
  repository_url: string;
  analysis: {
    complexity_score: number;
    skill_level: string;
    technology_trend: string;
    learning_value: number;
    commit_count: number;
    stars: number;
    forks: number;
    last_commit_date: string;
    contributors: string[];
    detected_languages: string[];
    detected_frameworks: string[];
  };
  recommendations: string[];
}

class ProjectService {
  async createProject(projectData: CreateProjectRequest): Promise<Project> {
    const response = await api.post<{ project: Project }>('/projects', projectData);
    return response.data.project;
  }

  async getProjects(filters?: ProjectFilters): Promise<ProjectsResponse> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    const response = await api.get<ProjectsResponse>(`/projects?${params.toString()}`);
    return response.data;
  }

  async getProject(id: string): Promise<Project> {
    const response = await api.get<{ project: Project }>(`/projects/${id}`);
    return response.data.project;
  }

  async updateProject(id: string, projectData: UpdateProjectRequest): Promise<Project> {
    const response = await api.patch<{ project: Project }>(`/projects/${id}`, projectData);
    return response.data.project;
  }

  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  }

  async getProjectStats(): Promise<ProjectStats> {
    const response = await api.get<{ stats: ProjectStats }>('/projects/stats');
    return response.data.stats;
  }

  async getFeaturedProjects(): Promise<Project[]> {
    const response = await api.get<{ projects: Project[] }>('/projects/featured');
    return response.data.projects;
  }

  async analyzeRepository(id: string): Promise<RepositoryAnalysis> {
    const response = await api.post<RepositoryAnalysis>(`/projects/${id}/analyze`);
    return response.data;
  }

  async createMilestone(projectId: string, milestoneData: CreateMilestoneRequest): Promise<ProjectMilestone> {
    const response = await api.post<{ milestone: ProjectMilestone }>(`/projects/${projectId}/milestones`, milestoneData);
    return response.data.milestone;
  }

  async getProjectMilestones(projectId: string): Promise<ProjectMilestone[]> {
    const response = await api.get<{ milestones: ProjectMilestone[] }>(`/projects/${projectId}/milestones`);
    return response.data.milestones;
  }

  // Utility methods for common filters
  async getProjectsByCategory(category: string): Promise<Project[]> {
    const response = await this.getProjects({ category, limit: 100 });
    return response.projects;
  }

  async getProjectsByStatus(status: string): Promise<Project[]> {
    const response = await this.getProjects({ status, limit: 100 });
    return response.projects;
  }

  async getActiveProjects(): Promise<Project[]> {
    return this.getProjectsByStatus('active');
  }

  async getCompletedProjects(): Promise<Project[]> {
    return this.getProjectsByStatus('completed');
  }

  async getProjectsByTechnology(technology: string): Promise<Project[]> {
    const response = await this.getProjects({ technology, limit: 100 });
    return response.projects;
  }

  async searchProjects(searchTerm: string): Promise<Project[]> {
    const response = await this.getProjects({ search: searchTerm, limit: 50 });
    return response.projects;
  }

  // Portfolio showcase methods
  async getPortfolioProjects(): Promise<Project[]> {
    const response = await this.getProjects({ 
      is_featured: true, 
      sort_by: 'updated_at', 
      sort_order: 'desc',
      limit: 20
    });
    return response.projects;
  }

  async toggleFeaturedStatus(id: string, featured: boolean): Promise<Project> {
    return this.updateProject(id, { is_featured: featured });
  }

  // Analytics and insights
  async getProjectTrends(): Promise<{ category: string; count: number }[]> {
    const stats = await this.getProjectStats();
    return Object.entries(stats.projects_by_category).map(([category, count]) => ({
      category,
      count,
    }));
  }

  async getTechnologyTrends(): Promise<TechnologyUsage[]> {
    const stats = await this.getProjectStats();
    return stats.top_technologies;
  }

  async getUpcomingMilestones(): Promise<ProjectMilestone[]> {
    const stats = await this.getProjectStats();
    return stats.upcoming_milestones;
  }
}

export const projectService = new ProjectService();
