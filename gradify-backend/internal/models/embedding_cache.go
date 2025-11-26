package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type EmbeddingCache struct {
	ID         uuid.UUID `gorm:"type:uuid;primary_key;default:uuid_generate_v4()" json:"id"`
	EntityID   uuid.UUID `gorm:"type:uuid;not null;index" json:"entity_id"`
	EntityType string    `gorm:"size:50;not null;index" json:"entity_type"`

	// Embedding Data
	EmbeddingVector string `gorm:"type:vector(1536)" json:"-"`
	ModelVersion    string `gorm:"size:100;not null" json:"model_version"`
	Metadata        string `gorm:"type:jsonb" json:"metadata"`

	// Cache Management
	HitCount     int        `gorm:"default:0" json:"hit_count"`
	LastAccessed time.Time  `json:"last_accessed"`
	ExpiresAt    *time.Time `json:"expires_at"`

	// Timestamps
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func (ec *EmbeddingCache) BeforeCreate(tx *gorm.DB) error {
	if ec.ID == uuid.Nil {
		ec.ID = uuid.New()
	}
	return nil
}
