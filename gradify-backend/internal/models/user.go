package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type User struct {
	ID        uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	Email     string    `gorm:"uniqueIndex;not null" json:"email" validate:"required,email"`
	Password  string    `gorm:"not null" json:"-" validate:"required,min=6"`
	FirstName string    `gorm:"size:100;not null" json:"first_name" validate:"required"`
	LastName  string    `gorm:"size:100;not null" json:"last_name" validate:"required"`

	// Academic Information
	University         string    `gorm:"size:255" json:"university"`
	Department         string    `gorm:"size:255" json:"department"`
	Program            string    `gorm:"size:100" json:"program"` 
	YearStarted        int       `json:"year_started"`
	AdvisorName        string    `gorm:"size:255" json:"advisor_name"`
	ExpectedGraduation time.Time `json:"expected_graduation"`

	// Profile Information
	GithubUsername    string   `gorm:"size:100" json:"github_username"`
	OrcidID           string   `gorm:"size:50" json:"orcid_id"`
	PersonalWebsite   string   `json:"personal_website"`
	ResearchInterests pq.StringArray `gorm:"type:text[]" json:"research_interests"`
	Skills            pq.StringArray `gorm:"type:text[]" json:"skills"`

	// Preferences
	Timezone                string `gorm:"size:50;default:UTC" json:"timezone"`
	NotificationPreferences string `gorm:"type:jsonb;default:'{}'" json:"notification_preferences"`
	PrivacySettings         string `gorm:"type:jsonb;default:'{}'" json:"privacy_settings"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	LastLogin *time.Time     `json:"last_login"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	Courses        []Course        `gorm:"foreignKey:UserID" json:"courses,omitempty"`
	Assignments    []Assignment    `gorm:"foreignKey:UserID" json:"assignments,omitempty"`
	Projects       []Project       `gorm:"foreignKey:UserID" json:"projects,omitempty"`
	ResearchPapers []ResearchPaper `gorm:"foreignKey:UserID" json:"research_papers,omitempty"`
	TimeSessions   []TimeSession   `gorm:"foreignKey:UserID" json:"time_sessions,omitempty"`
	AISuggestions  []AISuggestion  `gorm:"foreignKey:UserID" json:"ai_suggestions,omitempty"`
}

func (u *User) BeforeCreate(tx *gorm.DB) error {
	if u.ID == uuid.Nil {
		u.ID = uuid.New()
	}
	return nil
}
