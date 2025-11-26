export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  university?: string;
  department?: string;
  program?: string;
  year_started?: number;
  advisor_name?: string;
  expected_graduation?: string;
  github_username?: string;
  orcid_id?: string;
  personal_website?: string;
  research_interests?: string[];
  skills?: string[];
  timezone?: string;
  notification_preferences?: any;
  privacy_settings?: any;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface Course {
  id: string;
  user_id: string;
  course_code: string;
  course_name: string;
  instructor?: string;
  credits: number;
  semester: string;
  year: number;
  meeting_times?: string[];
  location?: string;
  description?: string;
  syllabus_url?: string;
  grade?: string;
  gpa_points?: number;
  status: string;
  final_grade_weight?: number;
  prerequisites?: string[];
  textbooks?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  user_id: string;
  course_id?: string;
  title: string;
  description?: string;
  type: string;
  priority: string;
  due_date: string;
  start_date?: string;
  estimated_hours?: number;
  actual_hours: number;
  status: string;
  progress: number;
  completion_date?: string;
  max_points?: number;
  earned_points?: number;
  grade?: string;
  feedback?: string;
  submission_url?: string;
  attachment_urls?: string[];
  external_links?: string[];
  tags?: string[];
  notes?: string;
  reminder_sent: boolean;
  created_at: string;
  updated_at: string;
  course?: Course;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  category: string;
  status: string;
  tech_stack?: string[];
  languages?: string[];
  frameworks?: string[];
  databases?: string[];
  deployment_platforms?: string[];
  github_url?: string;
  live_url?: string;
  documentation_url?: string;
  is_public: boolean;
  license?: string;
  last_commit_date?: string;
  commit_count: number;
  stars: number;
  forks: number;
  contributors?: string[];
  complexity_score?: number;
  skill_level?: string;
  technology_trend?: string;
  learning_value?: number;
  start_date?: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  estimated_hours?: number;
  actual_hours: number;
  tags?: string[];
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

export interface ResearchPaper {
  id: string;
  user_id: string;
  title: string;
  abstract?: string;
  keywords?: string[];
  authors: string[];
  status: string;
  submission_date?: string;
  acceptance_date?: string;
  publication_date?: string;
  venue_type?: string;
  venue_name?: string;
  venue_acronym?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  impact_factor?: number;
  acceptance_rate?: number;
  citations: number;
  downloads: number;
  views: number;
  doi?: string;
  arxiv_id?: string;
  pubmed_id?: string;
  url?: string;
  pdf_url?: string;
  research_area?: string;
  methodology?: string[];
  contributions?: string[];
  limitations?: string[];
  future_work?: string;
  file_path?: string;
  file_size?: number;
  file_hash?: string;
  technical_depth?: number;
  novelty_score?: number;
  reproducibility_score?: number;
  bibtex_entry?: string;
  reference_count: number;
  similar_papers?: string[];
  research_trend_score?: number;
  tags?: string[];
  notes?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

// Create/Update request types
export interface CreateResearchPaperRequest {
  title: string;
  abstract?: string;
  keywords?: string[];
  authors: string[];
  status?: string;
  venue_type?: string;
  venue_name?: string;
  venue_acronym?: string;
  research_area?: string;
  methodology?: string[];
  contributions?: string[];
  limitations?: string[];
  future_work?: string;
  tags?: string[];
  notes?: string;
  is_public?: boolean;
}

export interface CreateCourseRequest {
  course_code: string;
  course_name: string;
  instructor?: string;
  credits: number;
  semester: string;
  year: number;
  meeting_times?: string[];
  location?: string;
  description?: string;
  syllabus_url?: string;
  grade?: string;
  gpa_points?: number;
  status?: string;
  final_grade_weight?: number;
  prerequisites?: string[];
  textbooks?: string;
  notes?: string;
}

export interface CreateAssignmentRequest {
  course_id?: string;
  title: string;
  description?: string;
  type: string;
  priority?: string;
  due_date: string;
  start_date?: string;
  estimated_hours?: number;
  max_points?: number;
  attachment_urls?: string[];
  external_links?: string[];
  tags?: string[];
  notes?: string;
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

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ResearchStats {
  total_papers: number;
  published_papers: number;
  in_progress_papers: number;
  papers_this_month: number;
  draft_papers?: number;
  submitted_papers?: number;
  total_citations?: number;
  total_views?: number;
}

export interface CourseStats {
  total_courses: number;
  enrolled_courses: number;
  completed_courses: number;
  total_credits: number;
  completed_credits: number;
  current_gpa: number;
  courses_this_semester: number;
}

export interface AssignmentStats {
  total_assignments: number;
  completed_assignments: number;
  pending_assignments: number;
  overdue_assignments: number;
  upcoming_assignments: number;
  average_progress: number;
  total_estimated_hours: number;
  total_actual_hours: number;
}

export interface ProjectFilters {
  search?: string;
  category?: string;
  status?: string;
  technology?: string;
  skill_level?: string;
  is_featured?: boolean;
  sort_by?: 'created_at' | 'updated_at' | 'name' | 'complexity_score';
  sort_order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}

// Time Session types
export interface TimeSession {
  id: string;
  user_id: string;
  task_type: string;
  description?: string;
  start_time: string;
  end_time?: string;
  duration?: number;
  assignment_id?: string;
  project_id?: string;
  research_paper_id?: string;
  course_id?: string;
  productivity_rating?: number;
  notes?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateTimeSessionRequest {
  task_type: string;
  description?: string;
  start_time: string;
  end_time?: string;
  project_id?: string;
  course_id?: string;
  assignment_id?: string;
  research_paper_id?: string;
  productivity_rating?: number;
  tags?: string[];
  notes?: string;
}

export interface UpdateTimeSessionRequest extends Partial<CreateTimeSessionRequest> {}

export interface TimeSessionStats {
  total_hours: number;
  total_sessions: number;
  activity_breakdown: Record<string, number>;
  daily_breakdown: Record<string, number>;
  average_session_length: number;
}
