package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"

	"gradify-backend/internal/models"
)

type AIHandler struct {
	db        *gorm.DB
	aiBaseURL string
}

func NewAIHandler(db *gorm.DB, aiBaseURL string) *AIHandler {
	return &AIHandler{
		db:        db,
		aiBaseURL: aiBaseURL,
	}
}

// AI Research Analysis Endpoints

// AnalyzePaper handles POST /api/v1/ai/research/analyze-paper
func (h *AIHandler) AnalyzePaper(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		PaperContent string                 `json:"paper_content" binding:"required"`
		Metadata     map[string]interface{} `json:"metadata"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/research/analyze-paper", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to analyze paper"})
		return
	}

	// Store analysis result as AI suggestion
	suggestion := &models.AISuggestion{
		UserID:          uuid.MustParse(userID),
		Type:            "research_analysis",
		Title:           "Research Paper Analysis",
		Description:     "AI-powered analysis of your research paper",
		Content:         string(aiResponse),
		RelevanceScore:  0.9,
		Priority:        "high",
		Category:        "research",
		ConfidenceScore: 0.85,
		Status:          "pending",
	}

	if err := h.db.Create(suggestion).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to store analysis"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, gin.H{
		"analysis":      result,
		"suggestion_id": suggestion.ID,
	})
}

// GetResearchSuggestions handles POST /api/v1/ai/research/suggestions
func (h *AIHandler) GetResearchSuggestions(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		UserProfile     map[string]interface{}   `json:"user_profile" binding:"required"`
		ResearchHistory []map[string]interface{} `json:"research_history" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/research/suggestions", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get suggestions"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	// Store each suggestion in database
	if suggestions, ok := result["suggestions"].([]interface{}); ok {
		for i, suggestionData := range suggestions {
			if suggestionMap, ok := suggestionData.(map[string]interface{}); ok {
				suggestion := &models.AISuggestion{
					UserID:          uuid.MustParse(userID),
					Type:            "research_topic",
					Title:           fmt.Sprintf("Research Topic Suggestion %d", i+1),
					Description:     getStringFromMap(suggestionMap, "description"),
					Content:         marshalToJSON(suggestionMap),
					RelevanceScore:  0.8,
					Priority:        "medium",
					Category:        "research",
					ConfidenceScore: 0.75,
					Status:          "pending",
				}

				h.db.Create(suggestion)
			}
		}
	}

	c.JSON(http.StatusOK, result)
}

// GetResearchTrends handles GET /api/v1/ai/research/trends
func (h *AIHandler) GetResearchTrends(c *gin.Context) {
	field := c.DefaultQuery("field", "Computer Science")

	// Call AI service
	aiResponse, err := h.callAIService("GET", fmt.Sprintf("/api/v1/research/trends?field=%s", field), nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get trends"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// FindCollaborations handles POST /api/v1/ai/research/collaborations
func (h *AIHandler) FindCollaborations(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		UserProfile       map[string]interface{} `json:"user_profile" binding:"required"`
		ResearchInterests []string               `json:"research_interests" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/research/collaborations", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to find collaborations"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// AI Project Analysis Endpoints

// AnalyzeRepository handles POST /api/v1/ai/projects/analyze-repository
func (h *AIHandler) AnalyzeRepository(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		GithubURL string `json:"github_url" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/projects/analyze-repository", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to analyze repository"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	// Store analysis as AI suggestion
	suggestion := &models.AISuggestion{
		UserID:          uuid.MustParse(userID),
		Type:            "project_analysis",
		Title:           "Repository Analysis",
		Description:     fmt.Sprintf("AI analysis of repository: %s", req.GithubURL),
		Content:         string(aiResponse),
		RelevanceScore:  0.8,
		Priority:        "medium",
		Category:        "project",
		ConfidenceScore: 0.8,
		Status:          "pending",
	}

	h.db.Create(suggestion)

	c.JSON(http.StatusOK, gin.H{
		"analysis":      result,
		"suggestion_id": suggestion.ID,
	})
}

// GetProjectRecommendations handles POST /api/v1/ai/projects/recommendations
func (h *AIHandler) GetProjectRecommendations(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		UserSkills      []string `json:"user_skills" binding:"required"`
		LearningGoals   []string `json:"learning_goals" binding:"required"`
		ExperienceLevel string   `json:"experience_level"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.ExperienceLevel == "" {
		req.ExperienceLevel = "intermediate"
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/projects/recommendations", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get recommendations"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	// Store each recommendation in database
	if recommendations, ok := result["recommendations"].([]interface{}); ok {
		for _, recData := range recommendations {
			if recMap, ok := recData.(map[string]interface{}); ok {
				suggestion := &models.AISuggestion{
					UserID:          uuid.MustParse(userID),
					Type:            "project_recommendation",
					Title:           getStringFromMap(recMap, "title"),
					Description:     getStringFromMap(recMap, "description"),
					Content:         marshalToJSON(recMap),
					RelevanceScore:  0.85,
					Priority:        "medium",
					Category:        "project",
					ConfidenceScore: 0.8,
					Status:          "pending",
				}

				h.db.Create(suggestion)
			}
		}
	}

	c.JSON(http.StatusOK, result)
}

// GetTrendingTechnologies handles GET /api/v1/ai/projects/trending-technologies
func (h *AIHandler) GetTrendingTechnologies(c *gin.Context) {
	// Call AI service
	aiResponse, err := h.callAIService("GET", "/api/v1/projects/trending-technologies", nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get trending technologies"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// AnalyzeUserProjects handles GET /api/v1/ai/projects/analyze-user/:username
func (h *AIHandler) AnalyzeUserProjects(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	username := c.Param("username")
	if username == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Username is required"})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("GET", fmt.Sprintf("/api/v1/projects/analyze-user/%s", username), nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to analyze user projects"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// AI Utility Endpoints

// GenerateEmbedding handles POST /api/v1/ai/embeddings/generate
func (h *AIHandler) GenerateEmbedding(c *gin.Context) {
	var req struct {
		Text string `json:"text" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/embeddings/generate", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate embedding"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// SimilaritySearch handles POST /api/v1/ai/embeddings/similarity-search
func (h *AIHandler) SimilaritySearch(c *gin.Context) {
	var req struct {
		QueryEmbedding []float64 `json:"query_embedding" binding:"required"`
		EntityType     string    `json:"entity_type" binding:"required"`
		Limit          int       `json:"limit"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Limit == 0 {
		req.Limit = 10
	}

	// Call AI service
	aiResponse, err := h.callAIService("POST", "/api/v1/embeddings/similarity-search", req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to perform similarity search"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// SearchPapers handles GET /api/v1/ai/academic/search-papers
func (h *AIHandler) SearchPapers(c *gin.Context) {
	query := c.Query("query")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Query parameter is required"})
		return
	}

	limitStr := c.DefaultQuery("limit", "20")
	limit, err := strconv.Atoi(limitStr)
	if err != nil {
		limit = 20
	}

	// Call AI service
	aiResponse, err := h.callAIService("GET", fmt.Sprintf("/api/v1/academic/search-papers?query=%s&limit=%d", query, limit), nil)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search papers"})
		return
	}

	var result map[string]interface{}
	json.Unmarshal(aiResponse, &result)

	c.JSON(http.StatusOK, result)
}

// GetAISuggestions handles GET /api/v1/ai/suggestions
func (h *AIHandler) GetAISuggestions(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	limit := 50
	if limitStr := c.Query("limit"); limitStr != "" {
		if parsedLimit, err := strconv.Atoi(limitStr); err == nil {
			limit = parsedLimit
		}
	}

	suggestionType := c.Query("type")
	status := c.Query("status")

	// Build query
	query := h.db.Where("user_id = ?", userID).Order("created_at DESC").Limit(limit)

	if suggestionType != "" {
		query = query.Where("type = ?", suggestionType)
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	var suggestions []models.AISuggestion
	if err := query.Find(&suggestions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch suggestions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"suggestions": suggestions,
		"total":       len(suggestions),
	})
}

// UpdateSuggestionStatus handles PATCH /api/v1/ai/suggestions/:id
func (h *AIHandler) UpdateSuggestionStatus(c *gin.Context) {
	userID := c.GetString("user_id")
	if userID == "" {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	suggestionID := c.Param("id")
	if suggestionID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Suggestion ID is required"})
		return
	}

	var req struct {
		Status       string `json:"status"`
		UserFeedback string `json:"user_feedback"`
		Rating       int    `json:"rating"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Find and update suggestion
	var suggestion models.AISuggestion
	if err := h.db.Where("id = ? AND user_id = ?", suggestionID, userID).First(&suggestion).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Suggestion not found"})
		return
	}

	// Update fields
	updates := make(map[string]interface{})
	if req.Status != "" {
		updates["status"] = req.Status
	}
	if req.UserFeedback != "" {
		updates["user_feedback"] = req.UserFeedback
	}
	if req.Rating > 0 {
		updates["rating"] = req.Rating
	}

	now := time.Now()
	if req.Status == "accepted" || req.Status == "rejected" {
		updates["acted_at"] = &now
	}
	updates["viewed_at"] = &now

	if err := h.db.Model(&suggestion).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update suggestion"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Suggestion updated successfully"})
}

// Helper methods

func (h *AIHandler) callAIService(method, endpoint string, data interface{}) ([]byte, error) {
	url := h.aiBaseURL + endpoint

	var body []byte
	var err error

	if data != nil {
		body, err = json.Marshal(data)
		if err != nil {
			return nil, err
		}
	}

	req, err := http.NewRequest(method, url, bytes.NewBuffer(body))
	if err != nil {
		return nil, err
	}

	req.Header.Set("Content-Type", "application/json")

	client := &http.Client{Timeout: 60 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var response bytes.Buffer
	_, err = response.ReadFrom(resp.Body)
	if err != nil {
		return nil, err
	}

	if resp.StatusCode >= 400 {
		return nil, fmt.Errorf("AI service error: %d", resp.StatusCode)
	}

	return response.Bytes(), nil
}

func getStringFromMap(m map[string]interface{}, key string) string {
	if val, ok := m[key]; ok {
		if str, ok := val.(string); ok {
			return str
		}
	}
	return ""
}

func marshalToJSON(data interface{}) string {
	if jsonData, err := json.Marshal(data); err == nil {
		return string(jsonData)
	}
	return "{}"
}
