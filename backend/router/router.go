package router

import (
	"github.com/gin-gonic/gin"

	"github.com/JonesKwameOsei/rest-api-webserver/backend/config"
	"github.com/JonesKwameOsei/rest-api-webserver/backend/handlers"
)

func Setup(sh *handlers.StudentHandler, hh *handlers.HealthHandler, cfg *config.Config) *gin.Engine {
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	r := gin.New()
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	r.GET("/healthcheck", hh.Check)

	v1 := r.Group("/api/v1")
	{
		students := v1.Group("/students")
		{
			students.POST("", sh.Create)
			students.GET("", sh.GetAll)
			students.GET("/:id", sh.GetByID)
			students.PUT("/:id", sh.Update)
			students.DELETE("/:id", sh.Delete)
		}
	}

	return r
}
