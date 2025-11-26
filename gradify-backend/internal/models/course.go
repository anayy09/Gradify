package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type Course struct {
	ID     uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`

	// Course Information
	CourseCode string `gorm:"size:20;not null" json:"course_code" validate:"required"`
	CourseName string `gorm:"size:255;not null" json:"course_name" validate:"required"`
	Instructor string `gorm:"size:255" json:"instructor"`
	Credits    int    `gorm:"not null;check:credits > 0" json:"credits" validate:"required,min=1"`
	Semester   string `gorm:"size:50;not null" json:"semester" validate:"required"`
	Year       int    `gorm:"not null" json:"year" validate:"required"`

	// Schedule Information
	MeetingTimes pq.StringArray `gorm:"type:text[]" json:"meeting_times"`
	Location     string         `gorm:"size:255" json:"location"`
	Description  string         `gorm:"type:text" json:"description"`
	SyllabusURL  string         `json:"syllabus_url"`

	// Academic Tracking
	Grade            string  `gorm:"size:5" json:"grade"`
	GPAPoints        float64 `gorm:"type:decimal(3,2)" json:"gpa_points"`
	Status           string  `gorm:"size:20;default:enrolled" json:"status"`
	FinalGradeWeight float64 `gorm:"type:decimal(5,2);default:100.00" json:"final_grade_weight"`

	// Additional Information
	Prerequisites pq.StringArray `gorm:"type:text[]" json:"prerequisites"`
	Textbooks     string         `gorm:"type:jsonb;default:'[]'" json:"textbooks"`
	Notes         string         `json:"notes"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User        User         `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Assignments []Assignment `gorm:"foreignKey:CourseID" json:"assignments,omitempty"`
}

func (c *Course) BeforeCreate(tx *gorm.DB) error {
	if c.ID == uuid.Nil {
		c.ID = uuid.New()
	}
	return nil
}
