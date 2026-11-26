package routes

import (
	"net/http"
	"os"
	"path/filepath"
	"time"

	"bukit-kasih-backend/handlers"
	"bukit-kasih-backend/middleware"

	"github.com/gin-gonic/gin"
)

// SetupRouter initializes the Gin engine and configures all routing groups
func SetupRouter() *gin.Engine {
	r := gin.Default()

	// Trust private network proxies (Render, Vercel, Docker, Reverse Proxies)
	// This ensures client IP is read correctly from X-Forwarded-For headers
	r.ForwardedByClientIP = true
	_ = r.SetTrustedProxies([]string{"127.0.0.1", "::1", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"})

	// Apply Security, HTTPS redirect, and CORS middleware globally
	r.Use(middleware.HTTPSRedirectMiddleware())
	r.Use(middleware.CORSMiddleware())
	r.Use(middleware.SecurityHeadersMiddleware())

	// Serve uploaded files statically with directory listing disabled (OWASP A05)
	r.GET("/uploads/*filepath", func(c *gin.Context) {
		targetPath := filepath.Join("./uploads", filepath.Clean(c.Param("filepath")))
		info, err := os.Stat(targetPath)
		if err != nil || info.IsDir() {
			c.AbortWithStatus(http.StatusNotFound)
			return
		}
		c.File(targetPath)
	})

	// API Routes Group Version 1
	api := r.Group("/api/v1")
	api.Use(middleware.CSRFProtection())
	{
		// Health check
		api.GET("/health", func(c *gin.Context) {
			c.JSON(http.StatusOK, gin.H{
				"status":  "ok",
				"message": "Bukit Kasih Backend API is running successfully!",
			})
		})

		// Sensitive auth routes with rate limiting (10 requests per minute)
		authLimiter := middleware.RateLimiter(10, 1*time.Minute)
		api.POST("/auth/login", authLimiter, handlers.Login)
		api.POST("/auth/register", authLimiter, handlers.Register)
		api.POST("/auth/google", authLimiter, handlers.GoogleLogin)
		api.POST("/auth/logout", handlers.Logout)
		api.GET("/auth/profile", middleware.AuthMiddleware(), handlers.GetProfile)

		// Admin User Management & Dynamic Groq API Token Configuration routes
		api.GET("/users", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.GetAllUsers)
		api.GET("/admin/ai-config", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.GetAIConfig)
		api.PUT("/admin/ai-config", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateAIConfig)

		// Announcement routes
		api.GET("/announcements/active", handlers.GetActiveAnnouncement)
		api.GET("/announcements/history", handlers.GetAnnouncementHistory)
		api.POST("/announcements", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateAnnouncement)

		// Review routes
		api.GET("/reviews", handlers.GetAllReviews)
		api.GET("/reviews/activity/:activityId", handlers.GetReviewsByActivity)
		// Apply rate limiter to review submission (reusing authLimiter or general limiter)
		api.POST("/reviews", authLimiter, middleware.AuthMiddleware(), handlers.CreateReview)
		api.PATCH("/reviews/:id/status", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateReviewStatus)
		api.DELETE("/reviews/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.DeleteReview)

		// Inquiry routes (with rate limiting against bot spam: 10 requests per minute)
		inquiryLimiter := middleware.RateLimiter(10, 1*time.Minute)
		api.GET("/inquiries", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.GetInquiries)
		api.GET("/inquiries/user/:email", middleware.AuthMiddleware(), handlers.GetInquiriesByUser)
		api.POST("/inquiries", inquiryLimiter, handlers.CreateInquiry)
		api.PUT("/inquiries/:id/reply", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.ReplyInquiry)

		// Chatbot route (Context Injection enhanced with rate limiter to protect Groq AI quota: 20 req/min)
		chatLimiter := middleware.RateLimiter(20, 1*time.Minute)
		api.POST("/chat", chatLimiter, middleware.AuthMiddleware(), handlers.Chatbot)

		// Context Injection Knowledge Base routes
		api.GET("/knowledge", handlers.GetAllKnowledgeDocuments)
		api.GET("/knowledge/:id", handlers.GetKnowledgeDocumentByID)
		api.POST("/knowledge", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.CreateKnowledgeDocument)
		api.PUT("/knowledge/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateKnowledgeDocument)
		api.DELETE("/knowledge/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.DeleteKnowledgeDocument)

		// Hermes AI Shared Session routes
		api.GET("/hermes/messages", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.GetHermesMessages)
		api.POST("/hermes/send", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.SendHermesMessage)
		api.DELETE("/hermes/messages", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.ClearHermesMessages)
		api.POST("/hermes/test-connection", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.TestHermesTelegramConnection)
		api.POST("/hermes/telegram-webhook", handlers.TelegramWebhook)

		// Bookmark routes
		api.GET("/bookmarks", middleware.AuthMiddleware(), handlers.GetUserBookmarks)
		api.POST("/bookmarks/toggle", middleware.AuthMiddleware(), handlers.ToggleBookmark)
		api.GET("/bookmarks/stats", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.GetBookmarkStats)

		// Content Management routes (Activities and Destinations)
		api.GET("/activities", handlers.GetActivities)
		api.POST("/activities", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.CreateActivity)
		api.PUT("/activities/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateActivity)
		api.DELETE("/activities/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.DeleteActivity)

		api.GET("/destinations", handlers.GetDestinations)
		api.POST("/destinations", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.CreateDestination)
		api.PUT("/destinations/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateDestination)
		api.DELETE("/destinations/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.DeleteDestination)

		// Tourism Information & Facilities Management routes
		api.GET("/tourism-info", handlers.GetTourismInfo)
		api.PUT("/tourism-info", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateTourismInfo)
		api.GET("/tourism-facilities", handlers.GetTourismFacilities)
		api.POST("/tourism-facilities", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.CreateTourismFacility)
		api.PUT("/tourism-facilities/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UpdateTourismFacility)
		api.DELETE("/tourism-facilities/:id", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.DeleteTourismFacility)

		// Upload Image route
		api.POST("/upload", middleware.AuthMiddleware(), middleware.AdminOnly(), handlers.UploadImage)
	}

	return r
}
