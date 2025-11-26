package models

import (
	"time"
	"github.com/lib/pq"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Assignment struct {
	ID       uuid.UUID  `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID   uuid.UUID  `gorm:"type:uuid;not null;index" json:"user_id"`
	CourseID *uuid.UUID `gorm:"type:uuid;index" json:"course_id"`

	// Assignment Details
	Title       string `gorm:"size:255;not null" json:"title" validate:"required"`
	Description string `json:"description"`
	Type        string `gorm:"size:50;not null" json:"type" validate:"required"`
	Priority    string `gorm:"size:20;default:medium" json:"priority"`

	// Time Management
	DueDate        time.Time  `gorm:"not null" json:"due_date" validate:"required"`
	StartDate      *time.Time `json:"start_date"`
	EstimatedHours int        `json:"estimated_hours"`
	ActualHours    int        `gorm:"default:0" json:"actual_hours"`

	// Progress Tracking
	Status         string     `gorm:"size:20;default:todo" json:"status"`
	Progress       int        `gorm:"default:0;check:progress >= 0 AND progress <= 100" json:"progress"`
	CompletionDate *time.Time `json:"completion_date"`

	// Grading Information
	MaxPoints    float64 `gorm:"type:decimal(8,2)" json:"max_points"`
	EarnedPoints float64 `gorm:"type:decimal(8,2)" json:"earned_points"`
	Grade        string  `gorm:"size:10" json:"grade"`
	Feedback     string  `json:"feedback"`

	// Attachments and Links
	SubmissionURL  string         `json:"submission_url"`
	AttachmentURLs pq.StringArray  `gorm:"type:text[]" json:"attachment_urls"`
	ExternalLinks  pq.StringArray  `gorm:"type:text[]" json:"external_links"`

	// Metadata
	Tags         pq.StringArray `gorm:"type:text[]" json:"tags"`
	Notes        string         `json:"notes"`
	ReminderSent bool           `gorm:"default:false" json:"reminder_sent"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User   User    `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Course *Course `gorm:"foreignKey:CourseID" json:"course,omitempty"`
}

func (a *Assignment) BeforeCreate(tx *gorm.DB) error {
	if a.ID == uuid.Nil {
		a.ID = uuid.New()
	}
	return nil
}
