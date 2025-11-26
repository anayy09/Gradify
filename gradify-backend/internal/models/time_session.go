package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type TimeSession struct {
	ID     uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`

	// Session Information
	TaskType    string     `gorm:"size:50;not null" json:"task_type" validate:"required"`
	Description string     `json:"description"`
	StartTime   time.Time  `gorm:"not null" json:"start_time" validate:"required"`
	EndTime     *time.Time `json:"end_time"`
	Duration    int        `json:"duration"` // in minutes

	// Associated Entities
	AssignmentID    *uuid.UUID `gorm:"type:uuid;index" json:"assignment_id"`
	ProjectID       *uuid.UUID `gorm:"type:uuid;index" json:"project_id"`
	ResearchPaperID *uuid.UUID `gorm:"type:uuid;index" json:"research_paper_id"`
	CourseID        *uuid.UUID `gorm:"type:uuid;index" json:"course_id"`

	// Productivity Metrics
	ProductivityRating int      `gorm:"check:productivity_rating >= 1 AND productivity_rating <= 5" json:"productivity_rating"`
	Notes              string   `json:"notes"`
	Tags               pq.StringArray `gorm:"type:text[]" json:"tags"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User          User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Assignment    *Assignment    `gorm:"foreignKey:AssignmentID" json:"assignment,omitempty"`
	Project       *Project       `gorm:"foreignKey:ProjectID" json:"project,omitempty"`
	ResearchPaper *ResearchPaper `gorm:"foreignKey:ResearchPaperID" json:"research_paper,omitempty"`
	Course        *Course        `gorm:"foreignKey:CourseID" json:"course,omitempty"`
}

func (ts *TimeSession) BeforeCreate(tx *gorm.DB) error {
	if ts.ID == uuid.Nil {
		ts.ID = uuid.New()
	}
	return nil
}
