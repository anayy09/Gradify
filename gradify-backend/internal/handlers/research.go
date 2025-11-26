package handlers

import (
	"net/http"
	"strconv"
	"time"

	"gradify-backend/internal/database"
	"gradify-backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type ResearchHandler struct{}

type CreateResearchPaperRequest struct {
	Title         string   `json:"title" validate:"required"`
	Abstract      string   `json:"abstract"`
	Keywords      []string `json:"keywords"`
	Authors       []string `json:"authors" validate:"required"`
	Status        string   `json:"status"`
	VenueType     string   `json:"venue_type"`
	VenueName     string   `json:"venue_name"`
	VenueAcronym  string   `json:"venue_acronym"`
	ResearchArea  string   `json:"research_area"`
	Methodology   []string `json:"methodology"`
	Contributions []string `json:"contributions"`
	Limitations   []string `json:"limitations"`
	FutureWork    string   `json:"future_work"`
	Tags          []string `json:"tags"`
	Notes         string   `json:"notes"`
	IsPublic      bool     `json:"is_public"`
}

type UpdateResearchPaperRequest struct {
	Title         *string   `json:"title"`
	Abstract      *string   `json:"abstract"`
	Keywords      *[]string `json:"keywords"`
	Authors       *[]string `json:"authors"`
	Status        *string   `json:"status"`
	VenueType     *string   `json:"venue_type"`
	VenueName     *string   `json:"venue_name"`
	VenueAcronym  *string   `json:"venue_acronym"`
	ResearchArea  *string   `json:"research_area"`
	Methodology   *[]string `json:"methodology"`
	Contributions *[]string `json:"contributions"`
	Limitations   *[]string `json:"limitations"`
	FutureWork    *string   `json:"future_work"`
	Tags          *[]string `json:"tags"`
	Notes         *string   `json:"notes"`
	IsPublic      *bool     `json:"is_public"`
}

func NewResearchHandler() *ResearchHandler {
	return &ResearchHandler{}
}

func (h *ResearchHandler) CreatePaper(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req CreateResearchPaperRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Set default status if not provided
	if req.Status == "" {
		req.Status = "draft"
	}

	// Ensure all array fields are non-nil (empty slice instead of nil)
	if req.Keywords == nil {
		req.Keywords = []string{}
	}
	if req.Authors == nil {
		req.Authors = []string{}
	}
	if req.Methodology == nil {
		req.Methodology = []string{}
	}
	if req.Contributions == nil {
		req.Contributions = []string{}
	}
	if req.Limitations == nil {
		req.Limitations = []string{}
	}
	if req.Tags == nil {
		req.Tags = []string{}
	}

	paper := models.ResearchPaper{
		ID:             uuid.New(),
		UserID:         userID.(uuid.UUID),
		Title:          req.Title,
		Abstract:       req.Abstract,
		Keywords:       req.Keywords,
		Authors:        req.Authors,
		Status:         req.Status,
		VenueType:      req.VenueType,
		VenueName:      req.VenueName,
		VenueAcronym:   req.VenueAcronym,
		ResearchArea:   req.ResearchArea,
		Methodology:    req.Methodology,
		Contributions:  req.Contributions,
		Limitations:    req.Limitations,
		FutureWork:     req.FutureWork,
		Citations:      0,
		Downloads:      0,
		Views:          0,
		ReferenceCount: 0,
		Tags:           req.Tags,
		Notes:          req.Notes,
		IsPublic:       req.IsPublic,
		CreatedAt:      time.Now(),
		UpdatedAt:      time.Now(),
		TopicEmbedding: nil,
		NoveltyScore: 1,
		ReproducibilityScore: 1,
		TechnicalDepth: 1,
	}

	if err := database.DB.Create(&paper).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create research paper"})
		return
	}

	c.JSON(http.StatusCreated, paper)
}

func (h *ResearchHandler) GetPapers(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	status := c.Query("status")
	venueType := c.Query("venue_type")
	researchArea := c.Query("research_area")

	// Calculate offset
	offset := (page - 1) * limit

	// Build query
	query := database.DB.Where("user_id = ?", userID)

	if status != "" {
		query = query.Where("status = ?", status)
	}
	if venueType != "" {
		query = query.Where("venue_type = ?", venueType)
	}
	if researchArea != "" {
		query = query.Where("research_area ILIKE ?", "%"+researchArea+"%")
	}

	// Get total count
	var total int64
	query.Model(&models.ResearchPaper{}).Count(&total)

	// Get papers with pagination
	var papers []models.ResearchPaper
	if err := query.Order("created_at DESC").Limit(limit).Offset(offset).Find(&papers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch research papers"})
		return
	}

	// Calculate total pages
	totalPages := int((total + int64(limit) - 1) / int64(limit))

	c.JSON(http.StatusOK, gin.H{
		"data":        papers,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}

func (h *ResearchHandler) GetPaper(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	paperID := c.Param("id")
	if paperID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Paper ID is required"})
		return
	}

	var paper models.ResearchPaper
	if err := database.DB.Where("id = ? AND user_id = ?", paperID, userID).First(&paper).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Research paper not found"})
		return
	}

	// Increment view count
	database.DB.Model(&paper).Update("views", paper.Views+1)

	c.JSON(http.StatusOK, paper)
}

func (h *ResearchHandler) UpdatePaper(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	paperID := c.Param("id")
	if paperID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Paper ID is required"})
		return
	}

	var req UpdateResearchPaperRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var paper models.ResearchPaper
	if err := database.DB.Where("id = ? AND user_id = ?", paperID, userID).First(&paper).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Research paper not found"})
		return
	}

	// Update only provided fields
	updates := make(map[string]interface{})

	if req.Title != nil {
		updates["title"] = *req.Title
	}
	if req.Abstract != nil {
		updates["abstract"] = *req.Abstract
	}
	if req.Keywords != nil {
		updates["keywords"] = *req.Keywords
	}
	if req.Authors != nil {
		updates["authors"] = *req.Authors
	}
	if req.Status != nil {
		updates["status"] = *req.Status
	}
	if req.VenueType != nil {
		updates["venue_type"] = *req.VenueType
	}
	if req.VenueName != nil {
		updates["venue_name"] = *req.VenueName
	}
	if req.VenueAcronym != nil {
		updates["venue_acronym"] = *req.VenueAcronym
	}
	if req.ResearchArea != nil {
		updates["research_area"] = *req.ResearchArea
	}
	if req.Methodology != nil {
		updates["methodology"] = *req.Methodology
	}
	if req.Contributions != nil {
		updates["contributions"] = *req.Contributions
	}
	if req.Limitations != nil {
		updates["limitations"] = *req.Limitations
	}
	if req.FutureWork != nil {
		updates["future_work"] = *req.FutureWork
	}
	if req.Tags != nil {
		updates["tags"] = *req.Tags
	}
	if req.Notes != nil {
		updates["notes"] = *req.Notes
	}
	if req.IsPublic != nil {
		updates["is_public"] = *req.IsPublic
	}

	updates["updated_at"] = time.Now()

	if err := database.DB.Model(&paper).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update research paper"})
		return
	}

	// Fetch updated paper
	if err := database.DB.Where("id = ?", paperID).First(&paper).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch updated paper"})
		return
	}

	c.JSON(http.StatusOK, paper)
}

func (h *ResearchHandler) DeletePaper(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	paperID := c.Param("id")
	if paperID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Paper ID is required"})
		return
	}

	var paper models.ResearchPaper
	if err := database.DB.Where("id = ? AND user_id = ?", paperID, userID).First(&paper).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Research paper not found"})
		return
	}

	if err := database.DB.Delete(&paper).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete research paper"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Research paper deleted successfully"})
}

func (h *ResearchHandler) GetPaperStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var stats struct {
		TotalPapers      int64 `json:"total_papers"`
		DraftPapers      int64 `json:"draft_papers"`
		SubmittedPapers  int64 `json:"submitted_papers"`
		PublishedPapers  int64 `json:"published_papers"`
		InProgressPapers int64 `json:"in_progress_papers"`
		PapersThisMonth  int64 `json:"papers_this_month"`
		TotalCitations   int64 `json:"total_citations"`
		TotalViews       int64 `json:"total_views"`
	}

	// Get counts by status
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ?", userID).Count(&stats.TotalPapers)
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ? AND status = ?", userID, "draft").Count(&stats.DraftPapers)
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ? AND status IN ?", userID, []string{"submitted", "under_review", "revision_required"}).Count(&stats.SubmittedPapers)
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ? AND status IN ?", userID, []string{"accepted", "published"}).Count(&stats.PublishedPapers)

	// In progress papers (draft + submitted + under review)
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ? AND status IN ?", userID, []string{"draft", "submitted", "under_review", "revision_required"}).Count(&stats.InProgressPapers)

	// Papers created this month
	currentMonth := time.Now().Format("2006-01")
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ? AND created_at >= ?", userID, currentMonth+"-01").Count(&stats.PapersThisMonth)

	// Get sum of citations and views
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ?", userID).Select("COALESCE(SUM(citations), 0)").Scan(&stats.TotalCitations)
	database.DB.Model(&models.ResearchPaper{}).Where("user_id = ?", userID).Select("COALESCE(SUM(views), 0)").Scan(&stats.TotalViews)

	c.JSON(http.StatusOK, stats)
}
