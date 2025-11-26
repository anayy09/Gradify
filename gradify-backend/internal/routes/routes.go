package routes

import (
	"gradify-backend/internal/database"
	"gradify-backend/internal/handlers"
	"gradify-backend/internal/middleware"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(router *gin.Engine) {
	// Initialize handlers
	authHandler := handlers.NewAuthHandler()
	researchHandler := handlers.NewResearchHandler()
	courseHandler := handlers.NewCourseHandler()
	assignmentHandler := handlers.NewAssignmentHandler()
	projectHandler := handlers.NewProjectHandler()
	timeSessionHandler := &handlers.TimeSessionHandler{}
	academicEventHandler := &handlers.AcademicEventHandler{}
	aiHandler := handlers.NewAIHandler(database.GetDB(), "http://localhost:8001") // AI service URL

	// API v1 routes
	v1 := router.Group("/api/v1")

	// Auth routes (public)
	auth := v1.Group("/auth")
	{
		auth.POST("/register", authHandler.Register)
		auth.POST("/login", authHandler.Login)
	}

	// Protected routes
	protected := v1.Group("/")
	protected.Use(middleware.AuthMiddleware())
	{
		// User profile routes
		protected.GET("/profile", authHandler.GetProfile)

		// Research paper routes
		research := protected.Group("/research")
		{
			research.POST("/papers", researchHandler.CreatePaper)
			research.GET("/papers", researchHandler.GetPapers)
			research.GET("/papers/:id", researchHandler.GetPaper)
			research.PATCH("/papers/:id", researchHandler.UpdatePaper)
			research.DELETE("/papers/:id", researchHandler.DeletePaper)
			research.GET("/stats", researchHandler.GetPaperStats)
		}

		// Course management routes
		courses := protected.Group("/courses")
		{
			courses.POST("", courseHandler.CreateCourse)
			courses.GET("", courseHandler.GetCourses)
			courses.GET(":id", courseHandler.GetCourse)
			courses.PATCH(":id", courseHandler.UpdateCourse)
			courses.DELETE(":id", courseHandler.DeleteCourse)
			courses.GET("stats", courseHandler.GetCourseStats)
			courses.GET("by-status", courseHandler.GetCoursesByStatus)
		}

		// Assignment management routes
		assignments := protected.Group("/assignments")
		{
			assignments.POST("", assignmentHandler.CreateAssignment)
			assignments.GET("", assignmentHandler.GetAssignments)
			assignments.GET(":id", assignmentHandler.GetAssignment)
			assignments.PATCH(":id", assignmentHandler.UpdateAssignment)
			assignments.DELETE(":id", assignmentHandler.DeleteAssignment)
			assignments.GET("stats", assignmentHandler.GetAssignmentStats)
			assignments.GET("by-status", assignmentHandler.GetAssignmentsByStatus)
		}

		// Project portfolio management routes
		projects := protected.Group("/projects")
		{
			projects.POST("", projectHandler.CreateProject)
			projects.GET("", projectHandler.GetProjects)
			projects.GET("featured", projectHandler.GetFeaturedProjects)
			projects.GET("stats", projectHandler.GetProjectStats)
			projects.GET(":id", projectHandler.GetProject)
			projects.PATCH(":id", projectHandler.UpdateProject)
			projects.DELETE(":id", projectHandler.DeleteProject)
			projects.POST(":id/analyze", projectHandler.AnalyzeRepository)
			projects.POST(":id/milestones", projectHandler.CreateMilestone)
			projects.GET(":id/milestones", projectHandler.GetProjectMilestones)
		}

		// Time session tracking routes
		timeSessions := protected.Group("/time-sessions")
		{
			timeSessions.POST("", timeSessionHandler.CreateTimeSession)
			timeSessions.GET("", timeSessionHandler.GetTimeSessions)
			timeSessions.GET("active", timeSessionHandler.GetActiveSession)
			timeSessions.GET("stats", timeSessionHandler.GetTimeStats)
			timeSessions.GET(":id", timeSessionHandler.GetTimeSession)
			timeSessions.PATCH(":id", timeSessionHandler.UpdateTimeSession)
			timeSessions.DELETE(":id", timeSessionHandler.DeleteTimeSession)
			timeSessions.POST(":id/stop", timeSessionHandler.StopTimeSession)
		}

		// Academic events and calendar routes
		events := protected.Group("/events")
		{
			events.POST("", academicEventHandler.CreateEvent)
			events.GET("", academicEventHandler.GetEvents)
			events.GET("upcoming-deadlines", academicEventHandler.GetUpcomingDeadlines)
			events.GET("stats", academicEventHandler.GetEventStats)
			events.GET(":id", academicEventHandler.GetEvent)
			events.PATCH(":id", academicEventHandler.UpdateEvent)
			events.DELETE(":id", academicEventHandler.DeleteEvent)
		}

		// Academic milestones routes
		milestones := protected.Group("/milestones")
		{
			milestones.POST("", academicEventHandler.CreateMilestone)
			milestones.GET("", academicEventHandler.GetMilestones)
		}

		// AI-powered intelligence routes
		ai := protected.Group("/ai")
		{
			// Research AI endpoints
			research := ai.Group("/research")
			{
				research.POST("/analyze-paper", aiHandler.AnalyzePaper)
				research.POST("/suggestions", aiHandler.GetResearchSuggestions)
				research.GET("/trends", aiHandler.GetResearchTrends)
				research.POST("/collaborations", aiHandler.FindCollaborations)
			}

			// Project AI endpoints
			projects := ai.Group("/projects")
			{
				projects.POST("/analyze-repository", aiHandler.AnalyzeRepository)
				projects.POST("/recommendations", aiHandler.GetProjectRecommendations)
				projects.GET("/trending-technologies", aiHandler.GetTrendingTechnologies)
				projects.GET("/analyze-user/:username", aiHandler.AnalyzeUserProjects)
			}

			// Embedding and similarity endpoints
			embeddings := ai.Group("/embeddings")
			{
				embeddings.POST("/generate", aiHandler.GenerateEmbedding)
				embeddings.POST("/similarity-search", aiHandler.SimilaritySearch)
			}

			// Academic data endpoints
			academic := ai.Group("/academic")
			{
				academic.GET("/search-papers", aiHandler.SearchPapers)
			}

			// AI suggestions management
			ai.GET("/suggestions", aiHandler.GetAISuggestions)
			ai.PATCH("/suggestions/:id", aiHandler.UpdateSuggestionStatus)
		}
	}

	// Health check route
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status":  "ok",
			"message": "Gradify API is running",
		})
	})
}
