package handlers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gradify-backend/internal/database"
	"gradify-backend/internal/models"
)

type TimeSessionHandler struct{}

// CreateTimeSession creates a new time tracking session
func (h *TimeSessionHandler) CreateTimeSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		TaskType        string    `json:"task_type" binding:"required"`
		Description     string    `json:"description"`
		ProjectID       *string   `json:"project_id"`
		CourseID        *string   `json:"course_id"`
		AssignmentID    *string   `json:"assignment_id"`
		ResearchPaperID *string   `json:"research_paper_id"`
		StartTime       time.Time `json:"start_time" binding:"required"`
		EndTime         *time.Time `json:"end_time"`
		ProductivityRating int    `json:"productivity_rating"`
		Tags            []string  `json:"tags"`
		Notes           string    `json:"notes"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	session := models.TimeSession{
		ID:                 uuid.New(),
		UserID:             userID.(uuid.UUID),
		TaskType:           req.TaskType,
		Description:        req.Description,
		ProjectID:          parseUUID(req.ProjectID),
		CourseID:           parseUUID(req.CourseID),
		AssignmentID:       parseUUID(req.AssignmentID),
		ResearchPaperID:    parseUUID(req.ResearchPaperID),
		StartTime:          req.StartTime,
		EndTime:            req.EndTime,
		ProductivityRating: req.ProductivityRating,
		Tags:               req.Tags,
		Notes:              req.Notes,
	}

	if err := database.DB.Create(&session).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create time session"})
		return
	}

	c.JSON(http.StatusCreated, session)
}

// GetTimeSessions retrieves user's time sessions with filtering and pagination
func (h *TimeSessionHandler) GetTimeSessions(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	activityType := c.Query("activity_type")
	projectID := c.Query("project_id")
	startDate := c.Query("start_date")
	endDate := c.Query("end_date")

	offset := (page - 1) * limit

	query := database.DB.Where("user_id = ?", userID)

	// Apply filters
	if activityType != "" {
		query = query.Where("task_type = ?", activityType)
	}
	if projectID != "" {
		query = query.Where("project_id = ?", projectID)
	}
	if startDate != "" {
		query = query.Where("start_time >= ?", startDate)
	}
	if endDate != "" {
		query = query.Where("start_time <= ?", endDate)
	}

	var sessions []models.TimeSession
	var total int64

	// Get total count
	query.Model(&models.TimeSession{}).Count(&total)

	// Get paginated results
	err := query.Offset(offset).Limit(limit).Order("start_time DESC").Find(&sessions).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch time sessions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"sessions": sessions,
		"pagination": gin.H{
			"page":        page,
			"limit":       limit,
			"total":       total,
			"total_pages": (total + int64(limit) - 1) / int64(limit),
		},
	})
}

// GetTimeSession retrieves a specific time session
func (h *TimeSessionHandler) GetTimeSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	sessionID := c.Param("id")
	sessionUUID, err := uuid.Parse(sessionID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
		return
	}

	var session models.TimeSession
	err = database.DB.Where("id = ? AND user_id = ?", sessionUUID, userID).First(&session).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Time session not found"})
		return
	}

	c.JSON(http.StatusOK, session)
}

// UpdateTimeSession updates a time session
func (h *TimeSessionHandler) UpdateTimeSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	sessionID := c.Param("id")
	sessionUUID, err := uuid.Parse(sessionID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
		return
	}

	var session models.TimeSession
	err = database.DB.Where("id = ? AND user_id = ?", sessionUUID, userID).First(&session).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Time session not found"})
		return
	}

	var req struct {
		TaskType           string     `json:"task_type"`
		Description        string     `json:"description"`
		ProjectID          *string    `json:"project_id"`
		CourseID           *string    `json:"course_id"`
		AssignmentID       *string    `json:"assignment_id"`
		ResearchPaperID    *string    `json:"research_paper_id"`
		StartTime          *time.Time `json:"start_time"`
		EndTime            *time.Time `json:"end_time"`
		ProductivityRating int        `json:"productivity_rating"`
		Tags               []string   `json:"tags"`
		Notes              string     `json:"notes"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields
	if req.TaskType != "" {
		session.TaskType = req.TaskType
	}
	if req.Description != "" {
		session.Description = req.Description
	}
	if req.ProjectID != nil {
		session.ProjectID = parseUUID(req.ProjectID)
	}
	if req.CourseID != nil {
		session.CourseID = parseUUID(req.CourseID)
	}
	if req.AssignmentID != nil {
		session.AssignmentID = parseUUID(req.AssignmentID)
	}
	if req.ResearchPaperID != nil {
		session.ResearchPaperID = parseUUID(req.ResearchPaperID)
	}
	if req.StartTime != nil {
		session.StartTime = *req.StartTime
	}
	if req.EndTime != nil {
		session.EndTime = req.EndTime
	}
	if req.ProductivityRating > 0 {
		session.ProductivityRating = req.ProductivityRating
	}
	if req.Tags != nil {
		session.Tags = req.Tags
	}
	session.Notes = req.Notes

	if err := database.DB.Save(&session).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update time session"})
		return
	}

	c.JSON(http.StatusOK, session)
}

// DeleteTimeSession deletes a time session
func (h *TimeSessionHandler) DeleteTimeSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	sessionID := c.Param("id")
	sessionUUID, err := uuid.Parse(sessionID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
		return
	}

	result := database.DB.Where("id = ? AND user_id = ?", sessionUUID, userID).Delete(&models.TimeSession{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete time session"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Time session not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Time session deleted successfully"})
}

// StopTimeSession stops an active time session
func (h *TimeSessionHandler) StopTimeSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	sessionID := c.Param("id")
	sessionUUID, err := uuid.Parse(sessionID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid session ID"})
		return
	}

	var session models.TimeSession
	err = database.DB.Where("id = ? AND user_id = ? AND end_time IS NULL", sessionUUID, userID).First(&session).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Active time session not found"})
		return
	}

	now := time.Now()
	session.EndTime = &now

	if err := database.DB.Save(&session).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to stop time session"})
		return
	}

	c.JSON(http.StatusOK, session)
}

// GetTimeStats retrieves time tracking statistics
func (h *TimeSessionHandler) GetTimeStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	period := c.DefaultQuery("period", "week") // week, month, year
	
	var sessions []models.TimeSession
	var startDate time.Time

	now := time.Now()
	switch period {
	case "week":
		startDate = now.AddDate(0, 0, -7)
	case "month":
		startDate = now.AddDate(0, -1, 0)
	case "year":
		startDate = now.AddDate(-1, 0, 0)
	default:
		startDate = now.AddDate(0, 0, -7)
	}

	err := database.DB.Where("user_id = ? AND start_time >= ? AND end_time IS NOT NULL", 
		userID, startDate).Find(&sessions).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch time statistics"})
		return
	}

	// Calculate statistics
	stats := calculateTimeStats(sessions)
	
	c.JSON(http.StatusOK, stats)
}

// GetActiveSession retrieves the current active session for the user
func (h *TimeSessionHandler) GetActiveSession(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var session models.TimeSession
	err := database.DB.Where("user_id = ? AND end_time IS NULL", userID).First(&session).Error
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"active_session": nil})
		return
	}

	c.JSON(http.StatusOK, gin.H{"active_session": session})
}

// Helper functions
func parseUUID(s *string) *uuid.UUID {
	if s == nil || *s == "" {
		return nil
	}
	if parsed, err := uuid.Parse(*s); err == nil {
		return &parsed
	}
	return nil
}

func calculateTimeStats(sessions []models.TimeSession) map[string]interface{} {
	totalMinutes := 0.0
	activityStats := make(map[string]float64)
	dailyStats := make(map[string]float64)

	for _, session := range sessions {
		if session.EndTime != nil {
			duration := session.EndTime.Sub(session.StartTime).Minutes()
			totalMinutes += duration
			
			// Task type stats
			activityStats[session.TaskType] += duration
			
			// Daily stats
			day := session.StartTime.Format("2006-01-02")
			dailyStats[day] += duration
		}
	}

	return map[string]interface{}{
		"total_hours":      totalMinutes / 60,
		"total_sessions":   len(sessions),
		"activity_breakdown": activityStats,
		"daily_breakdown":  dailyStats,
		"average_session_length": func() float64 {
			if len(sessions) == 0 {
				return 0
			}
			return totalMinutes / float64(len(sessions))
		}(),
	}
}
