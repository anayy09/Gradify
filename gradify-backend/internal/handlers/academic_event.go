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

type AcademicEventHandler struct{}

// CreateEvent creates a new academic event
func (h *AcademicEventHandler) CreateEvent(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		Title               string    `json:"title" binding:"required"`
		Description         string    `json:"description"`
		EventType           string    `json:"event_type" binding:"required"`
		StartDate           time.Time `json:"start_date" binding:"required"`
		EndDate             *time.Time `json:"end_date"`
		Deadline            *time.Time `json:"deadline"`
		IsAllDay            bool      `json:"is_all_day"`
		TimeZone            string    `json:"time_zone"`
		VenueName           string    `json:"venue_name"`
		VenueLocation       string    `json:"venue_location"`
		VenueURL            string    `json:"venue_url"`
		SubmissionURL       string    `json:"submission_url"`
		Priority            string    `json:"priority"`
		IsRecurring         bool      `json:"is_recurring"`
		NotificationEnabled bool      `json:"notification_enabled"`
		NotificationTimes   []string  `json:"notification_times"`
		ResearchPaperID     *string   `json:"research_paper_id"`
		ProjectID           *string   `json:"project_id"`
		CourseID            *string   `json:"course_id"`
		Tags                []string  `json:"tags"`
		Notes               string    `json:"notes"`
		AttachmentURLs      []string  `json:"attachment_urls"`
		CFPDetails          string    `json:"cfp_details"`
		ParticipationStatus string    `json:"participation_status"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	event := models.AcademicEvent{
		ID:                  uuid.New(),
		UserID:              userID.(uuid.UUID),
		Title:               req.Title,
		Description:         req.Description,
		EventType:           req.EventType,
		StartDate:           req.StartDate,
		EndDate:             req.EndDate,
		Deadline:            req.Deadline,
		IsAllDay:            req.IsAllDay,
		TimeZone:            req.TimeZone,
		VenueName:           req.VenueName,
		VenueLocation:       req.VenueLocation,
		VenueURL:            req.VenueURL,
		SubmissionURL:       req.SubmissionURL,
		Priority:            req.Priority,
		IsRecurring:         req.IsRecurring,
		NotificationEnabled: req.NotificationEnabled,
		NotificationTimes:   req.NotificationTimes,
		ResearchPaperID:     parseUUID(req.ResearchPaperID),
		ProjectID:           parseUUID(req.ProjectID),
		CourseID:            parseUUID(req.CourseID),
		Tags:                req.Tags,
		Notes:               req.Notes,
		AttachmentURLs:      req.AttachmentURLs,
		CFPDetails:          req.CFPDetails,
		ParticipationStatus: req.ParticipationStatus,
		Status:              "upcoming",
	}

	if err := database.DB.Create(&event).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create academic event"})
		return
	}

	c.JSON(http.StatusCreated, event)
}

// GetEvents retrieves user's academic events with filtering
func (h *AcademicEventHandler) GetEvents(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	eventType := c.Query("event_type")
	status := c.Query("status")
	priority := c.Query("priority")
	startDate := c.Query("start_date")
	endDate := c.Query("end_date")
	upcoming := c.Query("upcoming") == "true"

	offset := (page - 1) * limit

	query := database.DB.Where("user_id = ?", userID)

	// Apply filters
	if eventType != "" {
		query = query.Where("event_type = ?", eventType)
	}
	if status != "" {
		query = query.Where("status = ?", status)
	}
	if priority != "" {
		query = query.Where("priority = ?", priority)
	}
	if startDate != "" {
		query = query.Where("start_date >= ?", startDate)
	}
	if endDate != "" {
		query = query.Where("start_date <= ?", endDate)
	}
	if upcoming {
		query = query.Where("start_date >= ?", time.Now())
	}

	var events []models.AcademicEvent
	var total int64

	// Get total count
	query.Model(&models.AcademicEvent{}).Count(&total)

	// Get paginated results
	err := query.Offset(offset).Limit(limit).Order("start_date ASC").Find(&events).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch academic events"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"events": events,
		"pagination": gin.H{
			"page":        page,
			"limit":       limit,
			"total":       total,
			"total_pages": (total + int64(limit) - 1) / int64(limit),
		},
	})
}

// GetEvent retrieves a specific academic event
func (h *AcademicEventHandler) GetEvent(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	eventID := c.Param("id")
	eventUUID, err := uuid.Parse(eventID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	var event models.AcademicEvent
	err = database.DB.Where("id = ? AND user_id = ?", eventUUID, userID).First(&event).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Academic event not found"})
		return
	}

	c.JSON(http.StatusOK, event)
}

// UpdateEvent updates an academic event
func (h *AcademicEventHandler) UpdateEvent(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	eventID := c.Param("id")
	eventUUID, err := uuid.Parse(eventID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	var event models.AcademicEvent
	err = database.DB.Where("id = ? AND user_id = ?", eventUUID, userID).First(&event).Error
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Academic event not found"})
		return
	}

	var req struct {
		Title               *string    `json:"title"`
		Description         *string    `json:"description"`
		EventType           *string    `json:"event_type"`
		StartDate           *time.Time `json:"start_date"`
		EndDate             *time.Time `json:"end_date"`
		Deadline            *time.Time `json:"deadline"`
		IsAllDay            *bool      `json:"is_all_day"`
		Status              *string    `json:"status"`
		Priority            *string    `json:"priority"`
		VenueName           *string    `json:"venue_name"`
		VenueLocation       *string    `json:"venue_location"`
		VenueURL            *string    `json:"venue_url"`
		SubmissionURL       *string    `json:"submission_url"`
		NotificationEnabled *bool      `json:"notification_enabled"`
		NotificationTimes   []string   `json:"notification_times"`
		Tags                []string   `json:"tags"`
		Notes               *string    `json:"notes"`
		ParticipationStatus *string    `json:"participation_status"`
		CompletionStatus    *string    `json:"completion_status"`
		Outcome             *string    `json:"outcome"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Update fields
	if req.Title != nil {
		event.Title = *req.Title
	}
	if req.Description != nil {
		event.Description = *req.Description
	}
	if req.EventType != nil {
		event.EventType = *req.EventType
	}
	if req.StartDate != nil {
		event.StartDate = *req.StartDate
	}
	if req.EndDate != nil {
		event.EndDate = req.EndDate
	}
	if req.Deadline != nil {
		event.Deadline = req.Deadline
	}
	if req.IsAllDay != nil {
		event.IsAllDay = *req.IsAllDay
	}
	if req.Status != nil {
		event.Status = *req.Status
	}
	if req.Priority != nil {
		event.Priority = *req.Priority
	}
	if req.VenueName != nil {
		event.VenueName = *req.VenueName
	}
	if req.VenueLocation != nil {
		event.VenueLocation = *req.VenueLocation
	}
	if req.VenueURL != nil {
		event.VenueURL = *req.VenueURL
	}
	if req.SubmissionURL != nil {
		event.SubmissionURL = *req.SubmissionURL
	}
	if req.NotificationEnabled != nil {
		event.NotificationEnabled = *req.NotificationEnabled
	}
	if req.NotificationTimes != nil {
		event.NotificationTimes = req.NotificationTimes
	}
	if req.Tags != nil {
		event.Tags = req.Tags
	}
	if req.Notes != nil {
		event.Notes = *req.Notes
	}
	if req.ParticipationStatus != nil {
		event.ParticipationStatus = *req.ParticipationStatus
	}
	if req.CompletionStatus != nil {
		event.CompletionStatus = *req.CompletionStatus
	}
	if req.Outcome != nil {
		event.Outcome = *req.Outcome
	}

	if err := database.DB.Save(&event).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update academic event"})
		return
	}

	c.JSON(http.StatusOK, event)
}

// DeleteEvent deletes an academic event
func (h *AcademicEventHandler) DeleteEvent(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	eventID := c.Param("id")
	eventUUID, err := uuid.Parse(eventID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid event ID"})
		return
	}

	result := database.DB.Where("id = ? AND user_id = ?", eventUUID, userID).Delete(&models.AcademicEvent{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete academic event"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Academic event not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Academic event deleted successfully"})
}

// GetUpcomingDeadlines retrieves upcoming deadlines
func (h *AcademicEventHandler) GetUpcomingDeadlines(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	days, _ := strconv.Atoi(c.DefaultQuery("days", "30"))
	now := time.Now()
	futureDate := now.AddDate(0, 0, days)

	var events []models.AcademicEvent
	err := database.DB.Where("user_id = ? AND deadline IS NOT NULL AND deadline BETWEEN ? AND ?", 
		userID, now, futureDate).Order("deadline ASC").Find(&events).Error
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch upcoming deadlines"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"deadlines": events})
}

// GetEventStats retrieves academic event statistics
func (h *AcademicEventHandler) GetEventStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var stats struct {
		TotalEvents      int64            `json:"total_events"`
		UpcomingEvents   int64            `json:"upcoming_events"`
		CompletedEvents  int64            `json:"completed_events"`
		EventsByType     map[string]int64 `json:"events_by_type"`
		EventsByPriority map[string]int64 `json:"events_by_priority"`
		UpcomingDeadlines int64           `json:"upcoming_deadlines"`
	}

	// Total events
	database.DB.Model(&models.AcademicEvent{}).Where("user_id = ?", userID).Count(&stats.TotalEvents)

	// Upcoming events
	database.DB.Model(&models.AcademicEvent{}).Where("user_id = ? AND start_date > ?", userID, time.Now()).Count(&stats.UpcomingEvents)

	// Completed events
	database.DB.Model(&models.AcademicEvent{}).Where("user_id = ? AND status = ?", userID, "completed").Count(&stats.CompletedEvents)

	// Upcoming deadlines (next 30 days)
	futureDate := time.Now().AddDate(0, 0, 30)
	database.DB.Model(&models.AcademicEvent{}).Where("user_id = ? AND deadline BETWEEN ? AND ?", 
		userID, time.Now(), futureDate).Count(&stats.UpcomingDeadlines)

	// Events by type
	rows, _ := database.DB.Model(&models.AcademicEvent{}).Select("event_type, count(*)").
		Where("user_id = ?", userID).Group("event_type").Rows()
	
	stats.EventsByType = make(map[string]int64)
	for rows.Next() {
		var eventType string
		var count int64
		rows.Scan(&eventType, &count)
		stats.EventsByType[eventType] = count
	}

	// Events by priority
	rows2, _ := database.DB.Model(&models.AcademicEvent{}).Select("priority, count(*)").
		Where("user_id = ?", userID).Group("priority").Rows()
	
	stats.EventsByPriority = make(map[string]int64)
	for rows2.Next() {
		var priority string
		var count int64
		rows2.Scan(&priority, &count)
		stats.EventsByPriority[priority] = count
	}

	c.JSON(http.StatusOK, stats)
}

// CreateMilestone creates a new academic milestone
func (h *AcademicEventHandler) CreateMilestone(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req struct {
		Title           string   `json:"title" binding:"required"`
		Description     string   `json:"description"`
		TargetDate      time.Time `json:"target_date" binding:"required"`
		Priority        string   `json:"priority"`
		EstimatedHours  int      `json:"estimated_hours"`
		EventID         *string  `json:"event_id"`
		ResearchPaperID *string  `json:"research_paper_id"`
		ProjectID       *string  `json:"project_id"`
		Prerequisites   []string `json:"prerequisites"`
		Tags            []string `json:"tags"`
		Notes           string   `json:"notes"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	milestone := models.AcademicMilestone{
		ID:              uuid.New(),
		UserID:          userID.(uuid.UUID),
		Title:           req.Title,
		Description:     req.Description,
		TargetDate:      req.TargetDate,
		Priority:        req.Priority,
		EstimatedHours:  req.EstimatedHours,
		EventID:         parseUUID(req.EventID),
		ResearchPaperID: parseUUID(req.ResearchPaperID),
		ProjectID:       parseUUID(req.ProjectID),
		Prerequisites:   req.Prerequisites,
		Tags:            req.Tags,
		Notes:           req.Notes,
		Status:          "not_started",
		Progress:        0,
	}

	if err := database.DB.Create(&milestone).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create milestone"})
		return
	}

	c.JSON(http.StatusCreated, milestone)
}

// GetMilestones retrieves user's academic milestones
func (h *AcademicEventHandler) GetMilestones(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var milestones []models.AcademicMilestone
	err := database.DB.Where("user_id = ?", userID).Order("target_date ASC").Find(&milestones).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch milestones"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"milestones": milestones})
}
