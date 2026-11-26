package dto

// ActivityDTO is used for incoming requests and outgoing responses
type ActivityDTO struct {
	ID          string   `json:"id" binding:"required"`
	Title       string   `json:"title" binding:"required"`
	Location    string   `json:"location"`
	Description string   `json:"description"`
	ImageURL    string   `json:"image"`
	Categories  []string `json:"categories"`
	Hours       string   `json:"hours"`
	Meta        string   `json:"meta"`
	IsFav       bool     `json:"isFav"`
	Difficulty  string   `json:"difficulty"`
	Tips        string   `json:"tips"`
}

type DestinationDTO struct {
	ID                uint   `json:"id"`
	Title             string `json:"title" binding:"required"`
	ImageURL          string `json:"image"`
	AltText           string `json:"altText"`
	DetailsTitle      string `json:"detailsTitle"`
	DetailsText       string `json:"detailsText"`
	DetailsTips       string `json:"detailsTips"`
	DetailsHours      string `json:"detailsHours"`
	DetailsDifficulty string `json:"detailsDifficulty"`
}

type TourismInfoDTO struct {
	ID               uint   `json:"id"`
	OperationalDays  string `json:"operationalDays"`
	OperationalHours string `json:"operationalHours"`
	TicketPrice      string `json:"ticketPrice"`
	TicketNote       string `json:"ticketNote"`
	ParkingMotor     string `json:"parkingMotor"`
	ParkingCar       string `json:"parkingCar"`
	LocationName     string `json:"locationName"`
	LocationRegion   string `json:"locationRegion"`
	Tip1Title        string `json:"tip1Title"`
	Tip1Desc         string `json:"tip1Desc"`
	Tip2Title        string `json:"tip2Title"`
	Tip2Desc         string `json:"tip2Desc"`
	Tip3Title        string `json:"tip3Title"`
	Tip3Desc         string `json:"tip3Desc"`
}

type TourismFacilityDTO struct {
	ID          uint   `json:"id"`
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	ImageURL    string `json:"image"`
	Badge       string `json:"badge"`
	ColSpan     string `json:"colSpan"`
}
