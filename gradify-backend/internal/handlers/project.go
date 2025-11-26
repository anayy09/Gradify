package handlers

import (
	"net/http"
	"strings"
	"time"

	"gradify-backend/internal/database"
	"gradify-backend/internal/models"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/lib/pq"
	"gorm.io/gorm"
)

type ProjectHandler struct{}

func NewProjectHandler() *ProjectHandler {
	return &ProjectHandler{}
}

// CreateProject creates a new project
func (h *ProjectHandler) CreateProject(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req models.CreateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	project := models.Project{
		UserID:               userID.(uuid.UUID),
		Name:                 req.Name,
		Description:          req.Description,
		Category:             req.Category,
		Status:               "planning",
		TechStack:            pq.StringArray(req.TechStack),
		Languages:            pq.StringArray(req.Languages),
		Frameworks:           pq.StringArray(req.Frameworks),
		Databases:            pq.StringArray(req.Databases),
		DeploymentPlatforms:  pq.StringArray(req.DeploymentPlatforms),
		GithubURL:            req.GithubURL,
		LiveURL:              req.LiveURL,
		DocumentationURL:     req.DocumentationURL,
		IsPublic:             true,
		License:              req.License,
		StartDate:            req.StartDate,
		TargetCompletionDate: req.TargetCompletionDate,
		EstimatedHours:       req.EstimatedHours,
		Tags:                 pq.StringArray(req.Tags),
		Notes:                req.Notes,
		IsFeatured:           false,
		ActualHours:          0,
	}

	if req.Status != "" {
		project.Status = req.Status
	}
	if req.IsPublic != nil {
		project.IsPublic = *req.IsPublic
	}
	if req.IsFeatured != nil {
		project.IsFeatured = *req.IsFeatured
	}

	if err := database.DB.Create(&project).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create project"})
		return
	}

	// Load user relationship
	if err := database.DB.Preload("User").First(&project, project.ID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load project details"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"project": project})
}

// GetProjects retrieves projects with filtering and pagination
func (h *ProjectHandler) GetProjects(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var filters models.ProjectFilters
	if err := c.ShouldBindQuery(&filters); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	query := database.DB.Where("user_id = ?", userID).Preload("User")

	// Apply filters
	if filters.Category != nil {
		query = query.Where("category = ?", *filters.Category)
	}
	if filters.Status != nil {
		query = query.Where("status = ?", *filters.Status)
	}
	if filters.SkillLevel != nil {
		query = query.Where("skill_level = ?", *filters.SkillLevel)
	}
	if filters.IsFeatured != nil {
		query = query.Where("is_featured = ?", *filters.IsFeatured)
	}
	if filters.Technology != nil {
		query = query.Where("? = ANY(tech_stack) OR ? = ANY(languages) OR ? = ANY(frameworks)",
			*filters.Technology, *filters.Technology, *filters.Technology)
	}
	if filters.Search != nil {
		searchTerm := "%" + *filters.Search + "%"
		query = query.Where("name ILIKE ? OR description ILIKE ?", searchTerm, searchTerm)
	}

	// Apply sorting
	sortBy := "created_at"
	if filters.SortBy != nil {
		allowedSorts := map[string]bool{
			"name": true, "created_at": true, "updated_at": true,
			"complexity_score": true, "stars": true,
		}
		if allowedSorts[*filters.SortBy] {
			sortBy = *filters.SortBy
		}
	}

	sortOrder := "DESC"
	if filters.SortOrder != nil && strings.ToUpper(*filters.SortOrder) == "ASC" {
		sortOrder = "ASC"
	}

	query = query.Order(sortBy + " " + sortOrder)

	// Count total records
	var total int64
	if err := query.Model(&models.Project{}).Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to count projects"})
		return
	}

	// Apply pagination
	offset := (filters.Page - 1) * filters.Limit
	query = query.Offset(offset).Limit(filters.Limit)

	var projects []models.Project
	if err := query.Find(&projects).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch projects"})
		return
	}

	// Calculate pagination metadata
	totalPages := (total + int64(filters.Limit) - 1) / int64(filters.Limit)

	c.JSON(http.StatusOK, gin.H{
		"projects": projects,
		"pagination": gin.H{
			"page":        filters.Page,
			"limit":       filters.Limit,
			"total":       total,
			"total_pages": totalPages,
		},
	})
}

// GetProject retrieves a specific project by ID
func (h *ProjectHandler) GetProject(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	var project models.Project
	if err := database.DB.Where("id = ? AND user_id = ?", projectID, userID).
		Preload("User").First(&project).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch project"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"project": project})
}

// UpdateProject updates an existing project
func (h *ProjectHandler) UpdateProject(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	var req models.UpdateProjectRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var project models.Project
	if err := database.DB.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch project"})
		return
	}

	// Update fields
	updates := make(map[string]interface{})
	if req.Name != nil {
		updates["name"] = *req.Name
	}
	if req.Description != nil {
		updates["description"] = *req.Description
	}
	if req.Category != nil {
		updates["category"] = *req.Category
	}
	if req.Status != nil {
		updates["status"] = *req.Status
		// Set completion date if status is completed
		if *req.Status == "completed" && project.ActualCompletionDate == nil {
			now := time.Now()
			updates["actual_completion_date"] = &now
		}
	}
	if req.TechStack != nil {
		updates["tech_stack"] = pq.StringArray(req.TechStack)
	}
	if req.Languages != nil {
		updates["languages"] = pq.StringArray(req.Languages)
	}
	if req.Frameworks != nil {
		updates["frameworks"] = pq.StringArray(req.Frameworks)
	}
	if req.Databases != nil {
		updates["databases"] = pq.StringArray(req.Databases)
	}
	if req.DeploymentPlatforms != nil {
		updates["deployment_platforms"] = pq.StringArray(req.DeploymentPlatforms)
	}
	if req.GithubURL != nil {
		updates["github_url"] = req.GithubURL
	}
	if req.LiveURL != nil {
		updates["live_url"] = req.LiveURL
	}
	if req.DocumentationURL != nil {
		updates["documentation_url"] = req.DocumentationURL
	}
	if req.IsPublic != nil {
		updates["is_public"] = *req.IsPublic
	}
	if req.License != nil {
		updates["license"] = req.License
	}
	if req.StartDate != nil {
		updates["start_date"] = req.StartDate
	}
	if req.TargetCompletionDate != nil {
		updates["target_completion_date"] = req.TargetCompletionDate
	}
	if req.ActualCompletionDate != nil {
		updates["actual_completion_date"] = req.ActualCompletionDate
	}
	if req.EstimatedHours != nil {
		updates["estimated_hours"] = req.EstimatedHours
	}
	if req.ActualHours != nil {
		updates["actual_hours"] = *req.ActualHours
	}
	if req.Tags != nil {
		updates["tags"] = pq.StringArray(req.Tags)
	}
	if req.Notes != nil {
		updates["notes"] = req.Notes
	}
	if req.IsFeatured != nil {
		updates["is_featured"] = *req.IsFeatured
	}

	if err := database.DB.Model(&project).Updates(updates).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update project"})
		return
	}

	// Reload project with relationships
	if err := database.DB.Preload("User").First(&project, project.ID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load updated project"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"project": project})
}

// DeleteProject deletes a project
func (h *ProjectHandler) DeleteProject(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	result := database.DB.Where("id = ? AND user_id = ?", projectID, userID).Delete(&models.Project{})
	if result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete project"})
		return
	}

	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Project deleted successfully"})
}

// GetProjectStats returns comprehensive project statistics
func (h *ProjectHandler) GetProjectStats(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var stats models.ProjectStats

	// Total projects
	database.DB.Model(&models.Project{}).Where("user_id = ?", userID).Count(&stats.TotalProjects)

	// Active projects
	database.DB.Model(&models.Project{}).Where("user_id = ? AND status = ?", userID, "active").Count(&stats.ActiveProjects)

	// Completed projects
	database.DB.Model(&models.Project{}).Where("user_id = ? AND status = ?", userID, "completed").Count(&stats.CompletedProjects)

	// Projects by category
	var categoryResults []struct {
		Category string `json:"category"`
		Count    int64  `json:"count"`
	}
	database.DB.Model(&models.Project{}).
		Select("category, COUNT(*) as count").
		Where("user_id = ?", userID).
		Group("category").
		Scan(&categoryResults)

	stats.ProjectsByCategory = make(map[string]int64)
	for _, result := range categoryResults {
		stats.ProjectsByCategory[result.Category] = result.Count
	}

	// Projects by status
	var statusResults []struct {
		Status string `json:"status"`
		Count  int64  `json:"count"`
	}
	database.DB.Model(&models.Project{}).
		Select("status, COUNT(*) as count").
		Where("user_id = ?", userID).
		Group("status").
		Scan(&statusResults)

	stats.ProjectsByStatus = make(map[string]int64)
	for _, result := range statusResults {
		stats.ProjectsByStatus[result.Status] = result.Count
	}

	// Total commits and stars
	var aggregateResults struct {
		TotalCommits int64 `json:"total_commits"`
		TotalStars   int64 `json:"total_stars"`
	}
	database.DB.Model(&models.Project{}).
		Select("SUM(commit_count) as total_commits, SUM(stars) as total_stars").
		Where("user_id = ?", userID).
		Scan(&aggregateResults)

	stats.TotalCommits = aggregateResults.TotalCommits
	stats.TotalStars = aggregateResults.TotalStars

	// Top technologies
	var techResults []struct {
		Technology string `json:"technology"`
		Count      int64  `json:"count"`
	}

	// Query for technologies from all tech-related arrays
	database.DB.Raw(`
		SELECT technology, COUNT(*) as count FROM (
			SELECT unnest(tech_stack) as technology FROM projects WHERE user_id = ?
			UNION ALL
			SELECT unnest(languages) as technology FROM projects WHERE user_id = ?
			UNION ALL
			SELECT unnest(frameworks) as technology FROM projects WHERE user_id = ?
		) t 
		GROUP BY technology 
		ORDER BY count DESC 
		LIMIT 10
	`, userID, userID, userID).Scan(&techResults)

	stats.TopTechnologies = make([]models.TechnologyUsage, len(techResults))
	for i, result := range techResults {
		percentage := float64(result.Count) / float64(stats.TotalProjects) * 100
		stats.TopTechnologies[i] = models.TechnologyUsage{
			Technology: result.Technology,
			Count:      result.Count,
			Percentage: percentage,
		}
	}

	// Average complexity
	var avgComplexity struct {
		AvgComplexity float64 `json:"avg_complexity"`
	}
	database.DB.Model(&models.Project{}).
		Select("AVG(complexity_score) as avg_complexity").
		Where("user_id = ? AND complexity_score IS NOT NULL", userID).
		Scan(&avgComplexity)
	stats.AverageComplexity = avgComplexity.AvgComplexity

	// Projects this month
	now := time.Now()
	startOfMonth := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())
	database.DB.Model(&models.Project{}).
		Where("user_id = ? AND created_at >= ?", userID, startOfMonth).
		Count(&stats.ProjectsThisMonth)

	// Completion rate
	if stats.TotalProjects > 0 {
		stats.CompletionRate = float64(stats.CompletedProjects) / float64(stats.TotalProjects) * 100
	}

	// Upcoming milestones (limit to 5)
	database.DB.Table("project_milestones").
		Select("project_milestones.*").
		Joins("JOIN projects ON projects.id = project_milestones.project_id").
		Where("projects.user_id = ? AND project_milestones.status != ? AND project_milestones.due_date IS NOT NULL", userID, "completed").
		Order("project_milestones.due_date ASC").
		Limit(5).
		Find(&stats.UpcomingMilestones)

	c.JSON(http.StatusOK, gin.H{"stats": stats})
}

// AnalyzeRepository analyzes a GitHub repository and updates project metadata
func (h *ProjectHandler) AnalyzeRepository(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	var project models.Project
	if err := database.DB.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch project"})
		return
	}

	if project.GithubURL == nil || *project.GithubURL == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Project has no GitHub URL"})
		return
	}

	// TODO: Implement actual GitHub API integration
	// For now, return mock analysis
	analysis := gin.H{
		"repository_url": *project.GithubURL,
		"analysis": gin.H{
			"complexity_score":    8,
			"skill_level":         "intermediate",
			"technology_trend":    "stable",
			"learning_value":      7,
			"commit_count":        142,
			"stars":               23,
			"forks":               5,
			"last_commit_date":    time.Now().AddDate(0, 0, -2),
			"contributors":        []string{"user1", "user2"},
			"detected_languages":  []string{"Go", "JavaScript", "HTML"},
			"detected_frameworks": []string{"Gin", "React"},
		},
		"recommendations": []string{
			"Add comprehensive unit tests",
			"Improve documentation",
			"Consider adding CI/CD pipeline",
			"Implement proper error handling",
		},
	}

	c.JSON(http.StatusOK, analysis)
}

// GetFeaturedProjects returns featured projects for portfolio showcase
func (h *ProjectHandler) GetFeaturedProjects(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var projects []models.Project
	if err := database.DB.Where("user_id = ? AND is_featured = ?", userID, true).
		Preload("User").
		Order("updated_at DESC").
		Find(&projects).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch featured projects"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"projects": projects})
}

// CreateMilestone creates a new milestone for a project
func (h *ProjectHandler) CreateMilestone(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	// Verify project ownership
	var project models.Project
	if err := database.DB.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify project"})
		return
	}

	var req models.CreateMilestoneRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	milestone := models.ProjectMilestone{
		ProjectID:      projectID,
		Title:          req.Title,
		Description:    req.Description,
		Status:         "pending",
		Priority:       "medium",
		DueDate:        req.DueDate,
		EstimatedHours: req.EstimatedHours,
		Dependencies:   pq.StringArray(req.Dependencies),
		ActualHours:    0,
	}

	if req.Status != "" {
		milestone.Status = req.Status
	}
	if req.Priority != "" {
		milestone.Priority = req.Priority
	}

	if err := database.DB.Create(&milestone).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create milestone"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"milestone": milestone})
}

// GetProjectMilestones retrieves milestones for a project
func (h *ProjectHandler) GetProjectMilestones(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	projectID, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid project ID"})
		return
	}

	// Verify project ownership
	var project models.Project
	if err := database.DB.Where("id = ? AND user_id = ?", projectID, userID).First(&project).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, gin.H{"error": "Project not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify project"})
		return
	}

	var milestones []models.ProjectMilestone
	if err := database.DB.Where("project_id = ?", projectID).
		Order("due_date ASC, priority DESC, created_at ASC").
		Find(&milestones).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch milestones"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"milestones": milestones})
}
