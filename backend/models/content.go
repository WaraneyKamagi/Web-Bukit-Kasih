package models

import (
	"gorm.io/gorm"
)

type Activity struct {
	gorm.Model
	ActivityID  string `gorm:"uniqueIndex;not null" json:"id"` // e.g. "act1"
	Title       string `gorm:"not null" json:"title"`
	Location    string `json:"location"`
	Description string `gorm:"type:text" json:"description"`
	ImageURL    string `gorm:"type:text" json:"image"`
	Categories  string `json:"categories"` // comma separated for simplicity in SQLite/Postgres
	Hours       string `json:"hours"`
	Meta        string `json:"meta"`
	IsFav       bool   `json:"isFav"`
	Difficulty  string `json:"difficulty"`
	Tips        string `gorm:"type:text" json:"tips"`
}

type Destination struct {
	gorm.Model
	Title             string `gorm:"not null" json:"title"`
	ImageURL          string `gorm:"type:text" json:"image"`
	AltText           string `json:"altText"`
	DetailsTitle      string `json:"detailsTitle"`
	DetailsText       string `gorm:"type:text" json:"detailsText"`
	DetailsTips       string `gorm:"type:text" json:"detailsTips"`
	DetailsHours      string `json:"detailsHours"`
	DetailsDifficulty string `json:"detailsDifficulty"`
}

type TourismInfo struct {
	gorm.Model
	OperationalDays  string `json:"operationalDays"`
	OperationalHours string `json:"operationalHours"`
	TicketPrice      string `json:"ticketPrice"`
	TicketNote       string `json:"ticketNote"`
	ParkingMotor     string `json:"parkingMotor"`
	ParkingCar       string `json:"parkingCar"`
	LocationName     string `json:"locationName"`
	LocationRegion   string `json:"locationRegion"`
	Tip1Title        string `json:"tip1Title"`
	Tip1Desc         string `gorm:"type:text" json:"tip1Desc"`
	Tip2Title        string `json:"tip2Title"`
	Tip2Desc         string `gorm:"type:text" json:"tip2Desc"`
	Tip3Title        string `json:"tip3Title"`
	Tip3Desc         string `gorm:"type:text" json:"tip3Desc"`
}

type TourismFacility struct {
	gorm.Model
	Title       string `gorm:"not null" json:"title"`
	Description string `gorm:"type:text" json:"description"`
	ImageURL    string `gorm:"type:text" json:"image"`
	Badge       string `json:"badge"`
	ColSpan     string `json:"colSpan"` // "large" (8 cols) or "small" (4 cols)
}

type SystemSetting struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	Key       string    `gorm:"uniqueIndex;not null" json:"key"`
	Value     string    `gorm:"type:text" json:"value"`
	UpdatedBy string    `json:"updatedBy"`
}
