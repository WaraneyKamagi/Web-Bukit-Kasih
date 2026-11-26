package services

import (
	"errors"
	"time"

	"bukit-kasih-backend/config"
	"bukit-kasih-backend/database"
	"bukit-kasih-backend/models"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type Claims struct {
	Email string `json:"email"`
	Name  string `json:"name"`
	Role  string `json:"role"`
	jwt.RegisteredClaims
}

func Login(email, password string) (string, *models.User, error) {
	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		return "", nil, errors.New("Email atau password salah!")
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return "", nil, errors.New("Email atau password salah!")
	}

	tokenString, err := GenerateJWT(user.Email, user.Name, user.Role)
	if err != nil {
		return "", nil, err
	}

	return tokenString, &user, nil
}

// GenerateJWT creates a signed JWT token for the user session
func GenerateJWT(email, name, role string) (string, error) {
	expirationTime := time.Now().Add(24 * time.Hour)
	claims := &Claims{
		Email: email,
		Name:  name,
		Role:  role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expirationTime),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(config.AppConfig.JWTSecret)
}

func GetProfile(email string) (*models.User, error) {
	var user models.User
	if err := database.DB.Where("email = ?", email).First(&user).Error; err != nil {
		return nil, err
	}
	return &user, nil
}

func Register(name, email, password string) error {
	// Check if user already exists
	var existingUser models.User
	if err := database.DB.Where("email = ?", email).First(&existingUser).Error; err == nil {
		return errors.New("Email ini sudah terdaftar!")
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	// Create user (always Wisatawan)
	newUser := models.User{
		Email:    email,
		Name:     name,
		Password: string(hashedPassword),
		Role:     "Wisatawan",
	}

	return database.DB.Create(&newUser).Error
}

// GetAllUsers retrieves all registered users for the Admin Dashboard view
func GetAllUsers() ([]models.User, error) {
	var users []models.User
	err := database.DB.Order("created_at desc").Find(&users).Error
	return users, err
}

// MaskAPIKey masks a secret key so only prefix and last 4 characters are visible
func MaskAPIKey(key string) string {
	if len(key) <= 10 {
		if key == "" {
			return "(Belum diatur)"
		}
		return "gsk_••••••••"
	}
	return key[:7] + "••••••••••••••••" + key[len(key)-4:]
}

// GetAIConfig returns the current masked Groq API key status and active model
func GetAIConfig() map[string]interface{} {
	key := config.AppConfig.GroqAPIKey
	model := config.AppConfig.GroqModel
	if model == "" {
		model = "llama-3.3-70b-versatile"
	}

	isConfigured := key != "" && key != "gsk_placeholder"
	return map[string]interface{}{
		"maskedApiKey": MaskAPIKey(key),
		"model":        model,
		"isConfigured": isConfigured,
	}
}

// UpdateAIConfig updates the Groq API key and/or model in memory and persists it in the database
func UpdateAIConfig(newAPIKey, newModel, adminEmail string) (map[string]interface{}, error) {
	if newAPIKey != "" {
		config.AppConfig.GroqAPIKey = newAPIKey
		var setting models.SystemSetting
		err := database.DB.Where("key = ?", "GROQ_API_KEY").First(&setting).Error
		if err != nil {
			setting = models.SystemSetting{
				Key:       "GROQ_API_KEY",
				Value:     newAPIKey,
				UpdatedBy: adminEmail,
			}
			_ = database.DB.Create(&setting).Error
		} else {
			setting.Value = newAPIKey
			setting.UpdatedBy = adminEmail
			_ = database.DB.Save(&setting).Error
		}
	}

	if newModel != "" {
		config.AppConfig.GroqModel = newModel
		var modelSetting models.SystemSetting
		err := database.DB.Where("key = ?", "GROQ_MODEL").First(&modelSetting).Error
		if err != nil {
			modelSetting = models.SystemSetting{
				Key:       "GROQ_MODEL",
				Value:     newModel,
				UpdatedBy: adminEmail,
			}
			_ = database.DB.Create(&modelSetting).Error
		} else {
			modelSetting.Value = newModel
			modelSetting.UpdatedBy = adminEmail
			_ = database.DB.Save(&modelSetting).Error
		}
	}

	return GetAIConfig(), nil
}
