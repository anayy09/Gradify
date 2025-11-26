package models

import (
	"time"
	"github.com/lib/pq"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type AISuggestion struct {
	ID     uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`

	// Suggestion Information
	Type        string `gorm:"size:50;not null" json:"type" validate:"required"` // research_topic, project, venue, collaboration
	Title       string `gorm:"size:255;not null" json:"title" validate:"required"`
	Description string `json:"description"`
	Content     string `gorm:"type:jsonb" json:"content"`

	// Relevance and Priority
	RelevanceScore float64 `gorm:"type:decimal(3,2)" json:"relevance_score"`
	Priority       string  `gorm:"size:20;default:medium" json:"priority"`
	Category       string  `gorm:"size:50" json:"category"`

	// AI Analysis
	ConfidenceScore float64      `gorm:"type:decimal(3,2)" json:"confidence_score"`
	SourceData      pq.StringArray `gorm:"type:text[]" json:"source_data"`
	Methodology     string         `json:"methodology"`

	// User Interaction
	Status       string     `gorm:"size:20;default:pending" json:"status"` // pending, accepted, rejected, implemented
	UserFeedback string     `json:"user_feedback"`
	Rating       int        `gorm:"check:rating >= 1 AND rating <= 5" json:"rating"`
	ViewedAt     *time.Time `json:"viewed_at"`
	ActedAt      *time.Time `json:"acted_at"`

	// Associated Entities
	RelatedProjectID       *uuid.UUID `gorm:"type:uuid;index" json:"related_project_id"`
	RelatedResearchPaperID *uuid.UUID `gorm:"type:uuid;index" json:"related_research_paper_id"`

	// Metadata
	Tags      pq.StringArray `gorm:"type:text[]" json:"tags"`
	ExpiresAt *time.Time `json:"expires_at"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User                 User           `gorm:"foreignKey:UserID" json:"user,omitempty"`
	RelatedProject       *Project       `gorm:"foreignKey:RelatedProjectID" json:"related_project,omitempty"`
	RelatedResearchPaper *ResearchPaper `gorm:"foreignKey:RelatedResearchPaperID" json:"related_research_paper,omitempty"`
}

func (ai *AISuggestion) BeforeCreate(tx *gorm.DB) error {
	if ai.ID == uuid.Nil {
		ai.ID = uuid.New()
	}
	return nil
}
