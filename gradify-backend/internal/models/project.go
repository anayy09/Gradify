package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type Project struct {
	ID     uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:uuid_generate_v4()"`
	UserID uuid.UUID `json:"user_id" gorm:"type:uuid;not null;index"`
	User   User      `json:"user,omitempty" gorm:"foreignKey:UserID"`

	// Project Information
	Name        string `json:"name" gorm:"size:255;not null"`
	Description string `json:"description" gorm:"type:text"`
	Category    string `json:"category" gorm:"size:50;not null;default:'personal'"` // personal, academic, research, work, open_source
	Status      string `json:"status" gorm:"size:20;not null;default:'planning'"`   // planning, active, completed, on_hold, cancelled

	// Technical Details
	TechStack           pq.StringArray `json:"tech_stack" gorm:"type:text[]"`           // ['React', 'Node.js', 'PostgreSQL']
	Languages           pq.StringArray `json:"languages" gorm:"type:text[]"`            // ['JavaScript', 'Python', 'Go']
	Frameworks          pq.StringArray `json:"frameworks" gorm:"type:text[]"`           // ['Express', 'React', 'Django']
	Databases           pq.StringArray `json:"databases" gorm:"type:text[]"`            // ['PostgreSQL', 'MongoDB', 'Redis']
	DeploymentPlatforms pq.StringArray `json:"deployment_platforms" gorm:"type:text[]"` // ['Vercel', 'Heroku', 'AWS']

	// Repository Information
	GithubURL        *string `json:"github_url" gorm:"type:text"`
	LiveURL          *string `json:"live_url" gorm:"type:text"`
	DocumentationURL *string `json:"documentation_url" gorm:"type:text"`
	IsPublic         bool    `json:"is_public" gorm:"default:true"`
	License          *string `json:"license" gorm:"size:50"`

	// Git Statistics (auto-updated)
	LastCommitDate *time.Time     `json:"last_commit_date"`
	CommitCount    int            `json:"commit_count" gorm:"default:0"`
	Stars          int            `json:"stars" gorm:"default:0"`
	Forks          int            `json:"forks" gorm:"default:0"`
	Contributors   pq.StringArray `json:"contributors" gorm:"type:text[]"`

	// AI Analysis Results
	ComplexityScore *int    `json:"complexity_score" gorm:"check:complexity_score >= 1 AND complexity_score <= 10"` // 1-10 scale
	SkillLevel      *string `json:"skill_level" gorm:"size:20"`                                                     // beginner, intermediate, advanced
	TechnologyTrend *string `json:"technology_trend" gorm:"size:20"`                                                // emerging, stable, declining
	LearningValue   *int    `json:"learning_value" gorm:"check:learning_value >= 1 AND learning_value <= 10"`       // 1-10 scale

	// Project Timeline
	StartDate            *time.Time `json:"start_date" gorm:"type:date"`
	TargetCompletionDate *time.Time `json:"target_completion_date" gorm:"type:date"`
	ActualCompletionDate *time.Time `json:"actual_completion_date" gorm:"type:date"`
	EstimatedHours       *int       `json:"estimated_hours"`
	ActualHours          int        `json:"actual_hours" gorm:"default:0"`

	// Metadata
	Tags       pq.StringArray `json:"tags" gorm:"type:text[]"`
	Notes      *string        `json:"notes" gorm:"type:text"`
	IsFeatured bool           `json:"is_featured" gorm:"default:false"`

	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at,omitempty" gorm:"index"`
}

type ProjectMilestone struct {
	ID        uuid.UUID `json:"id" gorm:"type:uuid;primary_key;default:uuid_generate_v4()"`
	ProjectID uuid.UUID `json:"project_id" gorm:"type:uuid;not null;index"`
	Project   Project   `json:"project,omitempty" gorm:"foreignKey:ProjectID"`

	// Milestone Information
	Title       string `json:"title" gorm:"size:255;not null"`
	Description string `json:"description" gorm:"type:text"`
	Status      string `json:"status" gorm:"size:20;not null;default:'pending'"` // pending, in_progress, completed, cancelled
	Priority    string `json:"priority" gorm:"size:20;default:'medium'"`         // low, medium, high, critical

	// Timeline
	DueDate        *time.Time `json:"due_date"`
	CompletedDate  *time.Time `json:"completed_date"`
	EstimatedHours *int       `json:"estimated_hours"`
	ActualHours    int        `json:"actual_hours" gorm:"default:0"`

	// Dependencies
	Dependencies pq.StringArray `json:"dependencies" gorm:"type:text[]"` // Array of milestone IDs
	BlockedBy    pq.StringArray `json:"blocked_by" gorm:"type:text[]"`   // Array of milestone IDs that block this one

	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at,omitempty" gorm:"index"`
}

type ProjectStats struct {
	TotalProjects      int64              `json:"total_projects"`
	ActiveProjects     int64              `json:"active_projects"`
	CompletedProjects  int64              `json:"completed_projects"`
	ProjectsByCategory map[string]int64   `json:"projects_by_category"`
	ProjectsByStatus   map[string]int64   `json:"projects_by_status"`
	TotalCommits       int64              `json:"total_commits"`
	TotalStars         int64              `json:"total_stars"`
	TopTechnologies    []TechnologyUsage  `json:"top_technologies"`
	AverageComplexity  float64            `json:"average_complexity"`
	ProjectsThisMonth  int64              `json:"projects_this_month"`
	CompletionRate     float64            `json:"completion_rate"`
	UpcomingMilestones []ProjectMilestone `json:"upcoming_milestones"`
}

type TechnologyUsage struct {
	Technology string  `json:"technology"`
	Count      int64   `json:"count"`
	Percentage float64 `json:"percentage"`
}

type CreateProjectRequest struct {
	Name                 string     `json:"name" binding:"required,min=1,max=255"`
	Description          string     `json:"description"`
	Category             string     `json:"category" binding:"required,oneof=personal academic research work open_source"`
	Status               string     `json:"status" binding:"omitempty,oneof=planning active completed on_hold cancelled"`
	TechStack            []string   `json:"tech_stack"`
	Languages            []string   `json:"languages"`
	Frameworks           []string   `json:"frameworks"`
	Databases            []string   `json:"databases"`
	DeploymentPlatforms  []string   `json:"deployment_platforms"`
	GithubURL            *string    `json:"github_url"`
	LiveURL              *string    `json:"live_url"`
	DocumentationURL     *string    `json:"documentation_url"`
	IsPublic             *bool      `json:"is_public"`
	License              *string    `json:"license"`
	StartDate            *time.Time `json:"start_date"`
	TargetCompletionDate *time.Time `json:"target_completion_date"`
	EstimatedHours       *int       `json:"estimated_hours"`
	Tags                 []string   `json:"tags"`
	Notes                *string    `json:"notes"`
	IsFeatured           *bool      `json:"is_featured"`
}

type UpdateProjectRequest struct {
	Name                 *string    `json:"name"`
	Description          *string    `json:"description"`
	Category             *string    `json:"category" binding:"omitempty,oneof=personal academic research work open_source"`
	Status               *string    `json:"status" binding:"omitempty,oneof=planning active completed on_hold cancelled"`
	TechStack            []string   `json:"tech_stack"`
	Languages            []string   `json:"languages"`
	Frameworks           []string   `json:"frameworks"`
	Databases            []string   `json:"databases"`
	DeploymentPlatforms  []string   `json:"deployment_platforms"`
	GithubURL            *string    `json:"github_url"`
	LiveURL              *string    `json:"live_url"`
	DocumentationURL     *string    `json:"documentation_url"`
	IsPublic             *bool      `json:"is_public"`
	License              *string    `json:"license"`
	StartDate            *time.Time `json:"start_date"`
	TargetCompletionDate *time.Time `json:"target_completion_date"`
	ActualCompletionDate *time.Time `json:"actual_completion_date"`
	EstimatedHours       *int       `json:"estimated_hours"`
	ActualHours          *int       `json:"actual_hours"`
	Tags                 []string   `json:"tags"`
	Notes                *string    `json:"notes"`
	IsFeatured           *bool      `json:"is_featured"`
}

type ProjectFilters struct {
	Category   *string `form:"category"`
	Status     *string `form:"status"`
	Technology *string `form:"technology"`
	SkillLevel *string `form:"skill_level"`
	IsFeatured *bool   `form:"is_featured"`
	Search     *string `form:"search"`
	SortBy     *string `form:"sort_by"`    // name, created_at, updated_at, complexity_score, stars
	SortOrder  *string `form:"sort_order"` // asc, desc
	Page       int     `form:"page,default=1"`
	Limit      int     `form:"limit,default=10"`
}

type CreateMilestoneRequest struct {
	Title          string     `json:"title" binding:"required,min=1,max=255"`
	Description    string     `json:"description"`
	Status         string     `json:"status" binding:"omitempty,oneof=pending in_progress completed cancelled"`
	Priority       string     `json:"priority" binding:"omitempty,oneof=low medium high critical"`
	DueDate        *time.Time `json:"due_date"`
	EstimatedHours *int       `json:"estimated_hours"`
	Dependencies   []string   `json:"dependencies"`
}

type UpdateMilestoneRequest struct {
	Title          *string    `json:"title"`
	Description    *string    `json:"description"`
	Status         *string    `json:"status" binding:"omitempty,oneof=pending in_progress completed cancelled"`
	Priority       *string    `json:"priority" binding:"omitempty,oneof=low medium high critical"`
	DueDate        *time.Time `json:"due_date"`
	CompletedDate  *time.Time `json:"completed_date"`
	EstimatedHours *int       `json:"estimated_hours"`
	ActualHours    *int       `json:"actual_hours"`
	Dependencies   []string   `json:"dependencies"`
}
