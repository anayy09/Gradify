package configs

import (
	"fmt"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	DBHost     string
	DBPort     string
	DBUser     string
	DBPassword string
	DBName     string
	JWTSecret  string
	APIKey     string
	BaseURL    string
	Port       string
}

func LoadConfig() (*Config, error) {
	// Load .env file from root directory
	if err := godotenv.Load("../.env"); err != nil {
		fmt.Println("Warning: No .env file found, using environment variables")
	}

	config := &Config{
		DBHost:     getEnv("DB_HOST", "localhost"),
		DBPort:     getEnv("DB_PORT", "5432"),
		DBUser:     getEnv("DB_USER", "postgres"),
		DBPassword: getEnv("DB_PASSWORD", "postgres"),
		DBName:     getEnv("DB_NAME", "gradify"),
		JWTSecret:  getEnv("JWT_SECRET", "default-secret-key"),
		APIKey:     getEnv("API_KEY", ""),
		BaseURL:    getEnv("BASE_URL", "https://api.ai.it.ufl.edu"),
		Port:       getEnv("PORT", "8080"),
	}

	return config, nil
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func (c *Config) GetDSN() string {
	return fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable TimeZone=UTC",
		c.DBHost, c.DBUser, c.DBPassword, c.DBName, c.DBPort)
}
