package models

import (
	"time"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type ResearchPaper struct {
	ID     uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	UserID uuid.UUID `gorm:"type:uuid;not null;index" json:"user_id"`

	// Paper Metadata
	Title    string         `gorm:"size:500;not null" json:"title" validate:"required"`
	Abstract string         `json:"abstract"`
	Keywords pq.StringArray `gorm:"type:text[]" json:"keywords"`
	Authors  pq.StringArray `gorm:"type:text[];not null" json:"authors" validate:"required"`

	// Publication Information
	Status          string     `gorm:"size:30;default:draft" json:"status"`
	SubmissionDate  *time.Time `json:"submission_date"`
	AcceptanceDate  *time.Time `json:"acceptance_date"`
	PublicationDate *time.Time `json:"publication_date"`

	// Venue Information
	VenueType    string `gorm:"size:20" json:"venue_type"`
	VenueName    string `gorm:"size:255" json:"venue_name"`
	VenueAcronym string `gorm:"size:20" json:"venue_acronym"`
	Volume       string `gorm:"size:20" json:"volume"`
	Issue        string `gorm:"size:20" json:"issue"`
	Pages        string `gorm:"size:20" json:"pages"`

	// Impact Metrics
	ImpactFactor   float64 `gorm:"type:decimal(6,3)" json:"impact_factor"`
	AcceptanceRate float64 `gorm:"type:decimal(5,2)" json:"acceptance_rate"`
	Citations      int     `gorm:"default:0" json:"citations"`
	Downloads      int     `gorm:"default:0" json:"downloads"`
	Views          int     `gorm:"default:0" json:"views"`

	// Identifiers and Links
	DOI      string `gorm:"size:255" json:"doi"`
	ArxivID  string `gorm:"size:50" json:"arxiv_id"`
	PubmedID string `gorm:"size:50" json:"pubmed_id"`
	URL      string `json:"url"`
	PDFURL   string `json:"pdf_url"`

	// Technical Details
	ResearchArea  string         `gorm:"size:100" json:"research_area"`
	Methodology   pq.StringArray `gorm:"type:text[]" json:"methodology"`
	Contributions pq.StringArray `gorm:"type:text[]" json:"contributions"`
	Limitations   pq.StringArray `gorm:"type:text[]" json:"limitations"`
	FutureWork    string         `json:"future_work"`

	// File Management
	FilePath string `json:"file_path"`
	FileSize int64  `json:"file_size"`
	FileHash string `gorm:"size:64" json:"file_hash"`

	// Research Quality Metrics
	TechnicalDepth       int `gorm:"check:technical_depth >= 1 AND technical_depth <= 10" json:"technical_depth"`
	NoveltyScore         int `gorm:"check:novelty_score >= 1 AND novelty_score <= 10" json:"novelty_score"`
	ReproducibilityScore int `gorm:"check:reproducibility_score >= 1 AND reproducibility_score <= 10" json:"reproducibility_score"`

	// Bibliographic Information
	BibtexEntry    string `json:"bibtex_entry"`
	ReferenceCount int    `gorm:"default:0" json:"reference_count"`

	// AI Analysis
	TopicEmbedding     *string        `gorm:"type:vector(1536)" json:"-"`
	SimilarPapers      pq.StringArray `gorm:"type:uuid[]" json:"similar_papers"`
	ResearchTrendScore float64        `gorm:"type:decimal(3,2)" json:"research_trend_score"`

	// Metadata
	Tags     pq.StringArray `gorm:"type:text[]" json:"tags"`
	Notes    string         `json:"notes"`
	IsPublic bool           `gorm:"default:false" json:"is_public"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User User `gorm:"foreignKey:UserID" json:"user,omitempty"`
}

func (rp *ResearchPaper) BeforeCreate(tx *gorm.DB) error {
	if rp.ID == uuid.Nil {
		rp.ID = uuid.New()
	}
	return nil
}
