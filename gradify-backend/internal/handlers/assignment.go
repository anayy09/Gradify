package handlers

import (
	"net/http"
	"strconv"
	"strings"
	"time"

	"gradify-backend/internal/database"
	"gradify-backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/lib/pq"
)

type AssignmentHandler struct{}

func NewAssignmentHandler() *AssignmentHandler {
	return &AssignmentHandler{}
}

type CreateAssignmentRequest struct {
	CourseID       *uuid.UUID     `json:"course_id"`
	Title          string         `json:"title" validate:"required"`
	Description    string         `json:"description"`
	Type           string         `json:"type" validate:"required"`
	Priority       string         `json:"priority"`
	DueDate        time.Time      `json:"due_date" validate:"required"`
	StartDate      *time.Time     `json:"start_date"`
	EstimatedHours int            `json:"estimated_hours"`
	MaxPoints      float64        `json:"max_points"`
	AttachmentURLs pq.StringArray `json:"attachment_urls"`
	ExternalLinks  pq.StringArray `json:"external_links"`
	Tags           pq.StringArray `json:"tags"`
	Notes          string         `json:"notes"`
}

type UpdateAssignmentRequest struct {
	CourseID       *uuid.UUID      `json:"course_id"`
	Title          *string         `json:"title"`
	Description    *string         `json:"description"`
	Type           *string         `json:"type"`
	Priority       *string         `json:"priority"`
	DueDate        *time.Time      `json:"due_date"`
	StartDate      *time.Time      `json:"start_date"`
	EstimatedHours *int            `json:"estimated_hours"`
	ActualHours    *int            `json:"actual_hours"`
	Status         *string         `json:"status"`
	Progress       *int            `json:"progress"`
	CompletionDate *time.Time      `json:"completion_date"`
	MaxPoints      *float64        `json:"max_points"`
	EarnedPoints   *float64        `json:"earned_points"`
	Grade          *string         `json:"grade"`
	Feedback       *string         `json:"feedback"`
	SubmissionURL  *string         `json:"submission_url"`
	AttachmentURLs *pq.StringArray `json:"attachment_urls"`
	ExternalLinks  *pq.StringArray `json:"external_links"`
	Tags           *pq.StringArray `json:"tags"`
	Notes          *string         `json:"notes"`
}

// CreateAssignment creates a new assignment
func (h *AssignmentHandler) CreateAssignment(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req CreateAssignmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Set default values
	if req.Priority == "" {
		req.Priority = "medium"
	}

	assignment := models.Assignment{
		ID:             uuid.New(),
		UserID:         userID.(uuid.UUID),
		CourseID:       req.CourseID,
		Title:          req.Title,
		Description:    req.Description,
		Type:           req.Type,
		Priority:       req.Priority,
		DueDate:        req.DueDate,
		StartDate:      req.StartDate,
		EstimatedHours: req.EstimatedHours,
		ActualHours:    0,
		Status:         "todo",
		Progress:       0,
		MaxPoints:      req.MaxPoints,
		AttachmentURLs: req.AttachmentURLs,
		ExternalLinks:  req.ExternalLinks,
		Tags:           req.Tags,
		Notes:          req.Notes,
		ReminderSent:   false,
	}

	if err := database.DB.Create(&assignment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create assignment"})
		return
	}

	// Load the assignment with course relationship
	if err := database.DB.Preload("Course").First(&assignment, assignment.ID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load assignment"})
		return
	}

	c.JSON(http.StatusCreated, assignment)
}

// GetAssignments retrieves assignments with filtering and pagination
func (h *AssignmentHandler) GetAssignments(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	status := c.Query("status")
	priority := c.Query("priority")
	courseID := c.Query("course_id")
	search := c.Query("search")
	overdue := c.Query("overdue")
	upcoming := c.Query("upcoming")

	offset := (page - 1) * limit

	query := database.DB.Where("user_id = ?", userID)

	// Apply filters
	if status != "" {
		statuses := strings.Split(status, ",")
		query = query.Where("status IN ?", statuses)
	}

	if priority != "" {
		priorities := strings.Split(priority, ",")
		query = query.Where("priority IN ?", priorities)
	}

	if courseID != "" {
		query = query.Where("course_id = ?", courseID)
	}

	if search != "" {
		query = query.Where("title ILIKE ? OR description ILIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if overdue == "true" {
		query = query.Where("due_date < ? AND status NOT IN ?", time.Now(), []string{"completed", "submitted", "graded"})
	}

	if upcoming != "" {
		days, _ := strconv.Atoi(upcoming)
		futureDate := time.Now().AddDate(0, 0, days)
		query = query.Where("due_date BETWEEN ? AND ?", time.Now(), futureDate)
	}

	// Count total assignments
	var total int64
	query.Model(&models.Assignment{}).Count(&total)

	// Get assignments with pagination
	var assignments []models.Assignment
	if err := query.Preload("Course").
		Order("due_date ASC").
		Offset(offset).
		Limit(limit).
		Find(&assignments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve assignments"})
		return
	}

	totalPages := (total + int64(limit) - 1) / int64(limit)

	c.JSON(http.StatusOK, gin.H{
		"data":        assignments,
		"total":       total,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}

// GetAssignment retrieves a single assignment by ID
func (h *AssignmentHandler) GetAssignment(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	assignmentID := c.Param("id")
	if assignmentID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Assignment ID is required"})
		return
	}

	var assignment models.Assignment
	if err := database.DB.Where("id = ? AND user_id = ?", assignmentID, userID).
		Preload("Course").
		First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Assignment not found"})
		return
	}

	c.JSON(http.StatusOK, assignment)
}

// UpdateAssignment updates an existing assignment
func (h *AssignmentHandler) UpdateAssignment(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	assignmentID := c.Param("id")
	if assignmentID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Assignment ID is required"})
		return
	}

	var req UpdateAssignmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Find existing assignment
	var assignment models.Assignment
	if err := database.DB.Where("id = ? AND user_id = ?", assignmentID, userID).First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Assignment not found"})
		return
	}

	// Update fields if provided
	if req.CourseID != nil {
		assignment.CourseID = req.CourseID
	}
	if req.Title != nil {
		assignment.Title = *req.Title
	}
	if req.Description != nil {
		assignment.Description = *req.Description
	}
	if req.Type != nil {
		assignment.Type = *req.Type
	}
	if req.Priority != nil {
		assignment.Priority = *req.Priority
	}
	if req.DueDate != nil {
		assignment.DueDate = *req.DueDate
	}
	if req.StartDate != nil {
		assignment.StartDate = req.StartDate
	}
	if req.EstimatedHours != nil {
		assignment.EstimatedHours = *req.EstimatedHours
	}
	if req.ActualHours != nil {
		assignment.ActualHours = *req.ActualHours
	}
	if req.Status != nil {
		assignment.Status = *req.Status
		// Auto-set completion date if marked as completed
		if *req.Status == "completed" && assignment.CompletionDate == nil {
			now := time.Now()
			assignment.CompletionDate = &now
		}
	}
	if req.Progress != nil {
		assignment.Progress = *req.Progress
	}
	if req.CompletionDate != nil {
		assignment.CompletionDate = req.CompletionDate
	}
	if req.MaxPoints != nil {
		assignment.MaxPoints = *req.MaxPoints
	}
	if req.EarnedPoints != nil {
		assignment.EarnedPoints = *req.EarnedPoints
	}
	if req.Grade != nil {
		assignment.Grade = *req.Grade
	}
	if req.Feedback != nil {
		assignment.Feedback = *req.Feedback
	}
	if req.SubmissionURL != nil {
		assignment.SubmissionURL = *req.SubmissionURL
	}
	if req.AttachmentURLs != nil {
		assignment.AttachmentURLs = *req.AttachmentURLs
	}
	if req.ExternalLinks != nil {
		assignment.ExternalLinks = *req.ExternalLinks
	}
	if req.Tags != nil {
		assignment.Tags = *req.Tags
	}
	if req.Notes != nil {
		assignment.Notes = *req.Notes
	}

	assignment.UpdatedAt = time.Now()

	if err := database.DB.Save(&assignment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update assignment"})
		return
	}

	// Load the assignment with course relationship
	if err := database.DB.Preload("Course").First(&assignment, assignment.ID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load assignment"})
		return
	}

	c.JSON(http.StatusOK, assignment)
}

// DeleteAssignment deletes an assignment
func (h *AssignmentHandler) DeleteAssignment(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	assignmentID := c.Param("id")
	if assignmentID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Assignment ID is required"})
		return
	}

	// Check if assignment exists and belongs to user
	var assignment models.Assignment
	if err := database.DB.Where("id = ? AND user_id = ?", assignmentID, userID).First(&assignment).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Assignment not found"})
		return
	}

	// Soft delete the assignment
	if err := database.DB.Delete(&assignment).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete assignment"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Assignment deleted successfully"})
}

// GetAssignmentStats returns assignment statistics
func (h *AssignmentHandler) GetAssignmentStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var stats struct {
		TotalAssignments     int64   `json:"total_assignments"`
		CompletedAssignments int64   `json:"completed_assignments"`
		PendingAssignments   int64   `json:"pending_assignments"`
		OverdueAssignments   int64   `json:"overdue_assignments"`
		UpcomingAssignments  int64   `json:"upcoming_assignments"`
		AverageProgress      float64 `json:"average_progress"`
		TotalEstimatedHours  int64   `json:"total_estimated_hours"`
		TotalActualHours     int64   `json:"total_actual_hours"`
	}

	// Get basic counts
	database.DB.Model(&models.Assignment{}).Where("user_id = ?", userID).Count(&stats.TotalAssignments)
	database.DB.Model(&models.Assignment{}).Where("user_id = ? AND status IN ?", userID, []string{"completed", "submitted", "graded"}).Count(&stats.CompletedAssignments)
	database.DB.Model(&models.Assignment{}).Where("user_id = ? AND status NOT IN ?", userID, []string{"completed", "submitted", "graded"}).Count(&stats.PendingAssignments)

	// Overdue assignments
	database.DB.Model(&models.Assignment{}).
		Where("user_id = ? AND due_date < ? AND status NOT IN ?", userID, time.Now(), []string{"completed", "submitted", "graded"}).
		Count(&stats.OverdueAssignments)

	// Upcoming assignments (next 7 days)
	nextWeek := time.Now().AddDate(0, 0, 7)
	database.DB.Model(&models.Assignment{}).
		Where("user_id = ? AND due_date BETWEEN ? AND ? AND status NOT IN ?", userID, time.Now(), nextWeek, []string{"completed", "submitted", "graded"}).
		Count(&stats.UpcomingAssignments)

	// Average progress
	database.DB.Model(&models.Assignment{}).
		Where("user_id = ?", userID).
		Select("COALESCE(AVG(progress), 0)").
		Scan(&stats.AverageProgress)

	// Hours tracking
	database.DB.Model(&models.Assignment{}).
		Where("user_id = ?", userID).
		Select("COALESCE(SUM(estimated_hours), 0)").
		Scan(&stats.TotalEstimatedHours)

	database.DB.Model(&models.Assignment{}).
		Where("user_id = ?", userID).
		Select("COALESCE(SUM(actual_hours), 0)").
		Scan(&stats.TotalActualHours)

	c.JSON(http.StatusOK, stats)
}

// GetAssignmentsByStatus returns assignments grouped by status
func (h *AssignmentHandler) GetAssignmentsByStatus(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var assignments []models.Assignment
	if err := database.DB.Where("user_id = ?", userID).
		Preload("Course").
		Order("due_date ASC").
		Find(&assignments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve assignments"})
		return
	}

	// Group assignments by status
	grouped := make(map[string][]models.Assignment)
	for _, assignment := range assignments {
		status := assignment.Status
		if status == "" {
			status = "todo"
		}
		grouped[status] = append(grouped[status], assignment)
	}

	c.JSON(http.StatusOK, grouped)
}
