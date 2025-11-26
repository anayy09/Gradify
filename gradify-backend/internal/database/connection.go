package database

import (
	"fmt"
	"log"

	"gradify-backend/configs"
	"gradify-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

func Connect() error {
	config, err := configs.LoadConfig()
	if err != nil {
		return fmt.Errorf("failed to load config: %w", err)
	}

	dsn := config.GetDSN()

	database, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return fmt.Errorf("failed to connect to database: %w", err)
	}

	DB = database
	log.Println("Database connected successfully")

	return nil
}

func Migrate() error {
	if DB == nil {
		return fmt.Errorf("database connection not established")
	}

	// Auto-migrate all models
	err := DB.AutoMigrate(
		&models.User{},
		&models.Course{},
		&models.Assignment{},
		&models.Project{},
		&models.ProjectMilestone{},
		&models.ResearchPaper{},
		&models.TimeSession{},
		&models.AcademicEvent{},
		&models.AcademicMilestone{},
		&models.AISuggestion{},
		&models.EmbeddingCache{},
	)

	if err != nil {
		return fmt.Errorf("failed to migrate database: %w", err)
	}

	log.Println("Database migration completed successfully")
	return nil
}

func GetDB() *gorm.DB {
	return DB
}
