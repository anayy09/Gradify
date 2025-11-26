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

type CourseHandler struct{}

func NewCourseHandler() *CourseHandler {
	return &CourseHandler{}
}

type CreateCourseRequest struct {
	CourseCode       string         `json:"course_code" validate:"required"`
	CourseName       string         `json:"course_name" validate:"required"`
	Instructor       string         `json:"instructor"`
	Credits          int            `json:"credits" validate:"required,min=1"`
	Semester         string         `json:"semester" validate:"required"`
	Year             int            `json:"year" validate:"required"`
	MeetingTimes     pq.StringArray `json:"meeting_times"`
	Location         string         `json:"location"`
	Description      string         `json:"description"`
	SyllabusURL      string         `json:"syllabus_url"`
	Grade            string         `json:"grade"`
	GPAPoints        float64        `json:"gpa_points"`
	Status           string         `json:"status"`
	FinalGradeWeight float64        `json:"final_grade_weight"`
	Prerequisites    pq.StringArray `json:"prerequisites"`
	Textbooks        string         `json:"textbooks"`
	Notes            string         `json:"notes"`
}

type UpdateCourseRequest struct {
	CourseCode       *string         `json:"course_code"`
	CourseName       *string         `json:"course_name"`
	Instructor       *string         `json:"instructor"`
	Credits          *int            `json:"credits"`
	Semester         *string         `json:"semester"`
	Year             *int            `json:"year"`
	MeetingTimes     *pq.StringArray `json:"meeting_times"`
	Location         *string         `json:"location"`
	Description      *string         `json:"description"`
	SyllabusURL      *string         `json:"syllabus_url"`
	Grade            *string         `json:"grade"`
	GPAPoints        *float64        `json:"gpa_points"`
	Status           *string         `json:"status"`
	FinalGradeWeight *float64        `json:"final_grade_weight"`
	Prerequisites    *pq.StringArray `json:"prerequisites"`
	Textbooks        *string         `json:"textbooks"`
	Notes            *string         `json:"notes"`
}

// CreateCourse creates a new course
func (h *CourseHandler) CreateCourse(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req CreateCourseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Set default values
	if req.Status == "" {
		req.Status = "enrolled"
	}
	if req.FinalGradeWeight == 0 {
		req.FinalGradeWeight = 100.0
	}

	course := models.Course{
		ID:               uuid.New(),
		UserID:           userID.(uuid.UUID),
		CourseCode:       req.CourseCode,
		CourseName:       req.CourseName,
		Instructor:       req.Instructor,
		Credits:          req.Credits,
		Semester:         req.Semester,
		Year:             req.Year,
		MeetingTimes:     req.MeetingTimes,
		Location:         req.Location,
		Description:      req.Description,
		SyllabusURL:      req.SyllabusURL,
		Grade:            req.Grade,
		GPAPoints:        req.GPAPoints,
		Status:           req.Status,
		FinalGradeWeight: req.FinalGradeWeight,
		Prerequisites:    req.Prerequisites,
		Textbooks:        req.Textbooks,
		Notes:            req.Notes,
		CreatedAt:        time.Now(),
		UpdatedAt:        time.Now(),
	}

	if err := database.DB.Create(&course).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create course"})
		return
	}

	c.JSON(http.StatusCreated, course)
}

// GetCourses retrieves courses with pagination and filtering
func (h *CourseHandler) GetCourses(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	semester := c.Query("semester")
	year := c.Query("year")
	status := c.Query("status")
	search := c.Query("search")

	if page < 1 {
		page = 1
	}
	if limit < 1 || limit > 100 {
		limit = 20
	}

	offset := (page - 1) * limit

	// Build query
	query := database.DB.Where("user_id = ?", userID)

	// Apply filters
	if semester != "" {
		query = query.Where("semester = ?", semester)
	}
	if year != "" {
		if yearInt, err := strconv.Atoi(year); err == nil {
			query = query.Where("year = ?", yearInt)
		}
	}
	if status != "" {
		statuses := strings.Split(status, ",")
		query = query.Where("status IN ?", statuses)
	}
	if search != "" {
		searchTerm := "%" + search + "%"
		query = query.Where("course_code ILIKE ? OR course_name ILIKE ? OR instructor ILIKE ?", searchTerm, searchTerm, searchTerm)
	}

	// Get total count
	var totalCount int64
	query.Model(&models.Course{}).Count(&totalCount)

	// Get courses with pagination
	var courses []models.Course
	if err := query.Offset(offset).Limit(limit).Order("year DESC, semester DESC, course_code ASC").Find(&courses).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve courses"})
		return
	}

	totalPages := (int(totalCount) + limit - 1) / limit

	c.JSON(http.StatusOK, gin.H{
		"data":        courses,
		"total":       totalCount,
		"page":        page,
		"limit":       limit,
		"total_pages": totalPages,
	})
}

// GetCourse retrieves a specific course by ID
func (h *CourseHandler) GetCourse(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	courseID := c.Param("id")
	if courseID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Course ID is required"})
		return
	}

	var course models.Course
	if err := database.DB.Where("id = ? AND user_id = ?", courseID, userID).First(&course).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Course not found"})
		return
	}

	c.JSON(http.StatusOK, course)
}

// UpdateCourse updates an existing course
func (h *CourseHandler) UpdateCourse(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	courseID := c.Param("id")
	if courseID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Course ID is required"})
		return
	}

	var req UpdateCourseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Find existing course
	var course models.Course
	if err := database.DB.Where("id = ? AND user_id = ?", courseID, userID).First(&course).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Course not found"})
		return
	}

	// Update fields if provided
	if req.CourseCode != nil {
		course.CourseCode = *req.CourseCode
	}
	if req.CourseName != nil {
		course.CourseName = *req.CourseName
	}
	if req.Instructor != nil {
		course.Instructor = *req.Instructor
	}
	if req.Credits != nil {
		course.Credits = *req.Credits
	}
	if req.Semester != nil {
		course.Semester = *req.Semester
	}
	if req.Year != nil {
		course.Year = *req.Year
	}
	if req.MeetingTimes != nil {
		course.MeetingTimes = *req.MeetingTimes
	}
	if req.Location != nil {
		course.Location = *req.Location
	}
	if req.Description != nil {
		course.Description = *req.Description
	}
	if req.SyllabusURL != nil {
		course.SyllabusURL = *req.SyllabusURL
	}
	if req.Grade != nil {
		course.Grade = *req.Grade
	}
	if req.GPAPoints != nil {
		course.GPAPoints = *req.GPAPoints
	}
	if req.Status != nil {
		course.Status = *req.Status
	}
	if req.FinalGradeWeight != nil {
		course.FinalGradeWeight = *req.FinalGradeWeight
	}
	if req.Prerequisites != nil {
		course.Prerequisites = *req.Prerequisites
	}
	if req.Textbooks != nil {
		course.Textbooks = *req.Textbooks
	}
	if req.Notes != nil {
		course.Notes = *req.Notes
	}

	course.UpdatedAt = time.Now()

	if err := database.DB.Save(&course).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update course"})
		return
	}

	c.JSON(http.StatusOK, course)
}

// DeleteCourse deletes a course
func (h *CourseHandler) DeleteCourse(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	courseID := c.Param("id")
	if courseID == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Course ID is required"})
		return
	}

	// Check if course exists and belongs to user
	var course models.Course
	if err := database.DB.Where("id = ? AND user_id = ?", courseID, userID).First(&course).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Course not found"})
		return
	}

	// Soft delete the course
	if err := database.DB.Delete(&course).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete course"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Course deleted successfully"})
}

// GetCourseStats returns course statistics
func (h *CourseHandler) GetCourseStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var stats struct {
		TotalCourses     int64   `json:"total_courses"`
		EnrolledCourses  int64   `json:"enrolled_courses"`
		CompletedCourses int64   `json:"completed_courses"`
		TotalCredits     int64   `json:"total_credits"`
		CompletedCredits int64   `json:"completed_credits"`
		CurrentGPA       float64 `json:"current_gpa"`
		CoursesThisSem   int64   `json:"courses_this_semester"`
	}

	// Get basic counts
	database.DB.Model(&models.Course{}).Where("user_id = ?", userID).Count(&stats.TotalCourses)
	database.DB.Model(&models.Course{}).Where("user_id = ? AND status = ?", userID, "enrolled").Count(&stats.EnrolledCourses)
	database.DB.Model(&models.Course{}).Where("user_id = ? AND status IN ?", userID, []string{"completed", "passed"}).Count(&stats.CompletedCourses)

	// Get credit sums
	database.DB.Model(&models.Course{}).Where("user_id = ?", userID).Select("COALESCE(SUM(credits), 0)").Scan(&stats.TotalCredits)
	database.DB.Model(&models.Course{}).Where("user_id = ? AND status IN ?", userID, []string{"completed", "passed"}).Select("COALESCE(SUM(credits), 0)").Scan(&stats.CompletedCredits)

	// Calculate GPA (only for courses with gpa_points > 0)
	var gpaData struct {
		TotalPoints  float64
		TotalCredits int64
	}
	database.DB.Model(&models.Course{}).
		Where("user_id = ? AND gpa_points > 0", userID).
		Select("COALESCE(SUM(gpa_points * credits), 0) as total_points, COALESCE(SUM(credits), 0) as total_credits").
		Scan(&gpaData)

	if gpaData.TotalCredits > 0 {
		stats.CurrentGPA = gpaData.TotalPoints / float64(gpaData.TotalCredits)
	}

	// Get current semester courses
	currentYear := time.Now().Year()
	currentMonth := time.Now().Month()
	var currentSemester string
	if currentMonth >= 8 || currentMonth <= 1 {
		currentSemester = "Fall"
		if currentMonth <= 1 {
			currentYear-- // Fall semester of previous year
		}
	} else if currentMonth >= 2 && currentMonth <= 5 {
		currentSemester = "Spring"
	} else {
		currentSemester = "Summer"
	}

	database.DB.Model(&models.Course{}).
		Where("user_id = ? AND semester = ? AND year = ?", userID, currentSemester, currentYear).
		Count(&stats.CoursesThisSem)

	c.JSON(http.StatusOK, stats)
}

// GetCoursesByStatus returns courses grouped by status
func (h *CourseHandler) GetCoursesByStatus(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var courses []models.Course
	if err := database.DB.Where("user_id = ?", userID).Order("year DESC, semester DESC, course_code ASC").Find(&courses).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve courses"})
		return
	}

	// Group courses by status
	grouped := make(map[string][]models.Course)
	for _, course := range courses {
		status := course.Status
		if status == "" {
			status = "enrolled"
		}
		grouped[status] = append(grouped[status], course)
	}

	c.JSON(http.StatusOK, grouped)
}
