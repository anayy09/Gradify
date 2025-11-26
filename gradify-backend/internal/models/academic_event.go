package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type AcademicEvent struct {
	ID          uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID      uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`

	// Event Basic Information
	Title       string `gorm:"size:255;not null" json:"title" validate:"required"`
	Description string `json:"description"`
	EventType   string `gorm:"size:50;not null" json:"event_type" validate:"required"` // conference, deadline, seminar, defense, meeting, milestone
	
	// Timing Information
	StartDate   time.Time  `gorm:"not null" json:"start_date" validate:"required"`
	EndDate     *time.Time `json:"end_date"`
	Deadline    *time.Time `json:"deadline"`
	IsAllDay    bool       `gorm:"default:false" json:"is_all_day"`
	TimeZone    string     `gorm:"size:50;default:'UTC'" json:"time_zone"`

	// Conference/Venue Specific
	VenueName     string `gorm:"size:255" json:"venue_name"`
	VenueLocation string `json:"venue_location"`
	VenueURL      string `json:"venue_url"`
	SubmissionURL string `json:"submission_url"`
	
	// Status and Priority
	Status     string `gorm:"size:50;default:'upcoming'" json:"status"` // upcoming, in_progress, completed, cancelled
	Priority   string `gorm:"size:20;default:'medium'" json:"priority"`  // low, medium, high, critical
	IsRecurring bool  `gorm:"default:false" json:"is_recurring"`
	
	// Notifications
	NotificationEnabled bool                `gorm:"default:true" json:"notification_enabled"`
	NotificationTimes   pq.StringArray      `gorm:"type:text[]" json:"notification_times"` // e.g., ["1d", "1w", "1h"]
	
	// Associated Entities
	ResearchPaperID *uuid.UUID `gorm:"type:uuid;index" json:"research_paper_id"`
	ProjectID       *uuid.UUID `gorm:"type:uuid;index" json:"project_id"`
	CourseID        *uuid.UUID `gorm:"type:uuid;index" json:"course_id"`
	
	// Additional Information
	Tags           pq.StringArray `gorm:"type:text[]" json:"tags"`
	Notes          string         `json:"notes"`
	AttachmentURLs pq.StringArray `gorm:"type:text[]" json:"attachment_urls"`
	
	// Conference/Event Specific Data
	CFPDetails       string `json:"cfp_details"`        // Call for Papers details
	ReviewerGuidelines string `json:"reviewer_guidelines"`
	SubmissionFormat string `json:"submission_format"`
	ExpectedAttendees int    `json:"expected_attendees"`
	RegistrationFee  float64 `json:"registration_fee"`
	
	// Tracking and Analytics
	ParticipationStatus string         `gorm:"size:50" json:"participation_status"` // attending, presenting, reviewing, organizing
	CompletionStatus    string         `gorm:"size:50" json:"completion_status"`    // pending, submitted, accepted, rejected
	Outcome             string         `json:"outcome"`
	FollowUpActions     pq.StringArray `gorm:"type:text[]" json:"follow_up_actions"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User          User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	ResearchPaper *ResearchPaper `gorm:"foreignKey:ResearchPaperID" json:"research_paper,omitempty"`
	Project       *Project       `gorm:"foreignKey:ProjectID" json:"project,omitempty"`
	Course        *Course        `gorm:"foreignKey:CourseID" json:"course,omitempty"`
}

type AcademicMilestone struct {
	ID          uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID      uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`
	EventID     *uuid.UUID `gorm:"type:uuid;index" json:"event_id"`

	// Milestone Information
	Title         string     `gorm:"size:255;not null" json:"title" validate:"required"`
	Description   string     `json:"description"`
	TargetDate    time.Time  `gorm:"not null" json:"target_date" validate:"required"`
	CompletedDate *time.Time `json:"completed_date"`
	
	// Progress Tracking
	Progress       int    `gorm:"check:progress >= 0 AND progress <= 100;default:0" json:"progress"`
	Status         string `gorm:"size:50;default:'not_started'" json:"status"` // not_started, in_progress, completed, blocked, cancelled
	Priority       string `gorm:"size:20;default:'medium'" json:"priority"`
	EstimatedHours int    `json:"estimated_hours"`
	ActualHours    int    `json:"actual_hours"`
	
	// Dependencies
	Prerequisites pq.StringArray `gorm:"type:text[]" json:"prerequisites"` // UUIDs of prerequisite milestones
	Dependencies  pq.StringArray `gorm:"type:text[]" json:"dependencies"`  // UUIDs of dependent milestones
	
	// Associated Entities
	ResearchPaperID *uuid.UUID `gorm:"type:uuid;index" json:"research_paper_id"`
	ProjectID       *uuid.UUID `gorm:"type:uuid;index" json:"project_id"`
	
	// Tracking
	Tags  pq.StringArray `gorm:"type:text[]" json:"tags"`
	Notes string         `json:"notes"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User          User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Event         *AcademicEvent `gorm:"foreignKey:EventID" json:"event,omitempty"`
	ResearchPaper *ResearchPaper `gorm:"foreignKey:ResearchPaperID" json:"research_paper,omitempty"`
	Project       *Project       `gorm:"foreignKey:ProjectID" json:"project,omitempty"`
}

func (ae *AcademicEvent) BeforeCreate(tx *gorm.DB) error {
	if ae.ID == uuid.Nil {
		ae.ID = uuid.New()
	}
	return nil
}

func (am *AcademicMilestone) BeforeCreate(tx *gorm.DB) error {
	if am.ID == uuid.Nil {
		am.ID = uuid.New()
	}
	return nil
}
