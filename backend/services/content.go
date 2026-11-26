package services

import (
	"strings"

	"bukit-kasih-backend/database"
	"bukit-kasih-backend/dto"
	"bukit-kasih-backend/models"
)

// --- MAPPERS ---

func MapActivityToDTO(a models.Activity) dto.ActivityDTO {
	categories := []string{}
	if a.Categories != "" {
		cats := strings.Split(a.Categories, ",")
		for _, c := range cats {
			categories = append(categories, strings.TrimSpace(c))
		}
	}
	return dto.ActivityDTO{
		ID:          a.ActivityID,
		Title:       a.Title,
		Location:    a.Location,
		Description: a.Description,
		ImageURL:    a.ImageURL,
		Categories:  categories,
		Hours:       a.Hours,
		Meta:        a.Meta,
		IsFav:       a.IsFav,
		Difficulty:  a.Difficulty,
		Tips:        a.Tips,
	}
}

func MapDTOToActivity(d dto.ActivityDTO) models.Activity {
	return models.Activity{
		ActivityID:  d.ID,
		Title:       d.Title,
		Location:    d.Location,
		Description: d.Description,
		ImageURL:    d.ImageURL,
		Categories:  strings.Join(d.Categories, ", "),
		Hours:       d.Hours,
		Meta:        d.Meta,
		IsFav:       d.IsFav,
		Difficulty:  d.Difficulty,
		Tips:        d.Tips,
	}
}

func MapDestinationToDTO(d models.Destination) dto.DestinationDTO {
	return dto.DestinationDTO{
		ID:                d.ID,
		Title:             d.Title,
		ImageURL:          d.ImageURL,
		AltText:           d.AltText,
		DetailsTitle:      d.DetailsTitle,
		DetailsText:       d.DetailsText,
		DetailsTips:       d.DetailsTips,
		DetailsHours:      d.DetailsHours,
		DetailsDifficulty: d.DetailsDifficulty,
	}
}

func MapDTOToDestination(d dto.DestinationDTO) models.Destination {
	return models.Destination{
		Title:             d.Title,
		ImageURL:          d.ImageURL,
		AltText:           d.AltText,
		DetailsTitle:      d.DetailsTitle,
		DetailsText:       d.DetailsText,
		DetailsTips:       d.DetailsTips,
		DetailsHours:      d.DetailsHours,
		DetailsDifficulty: d.DetailsDifficulty,
	}
}

// --- ACTIVITIES ---

func GetActivities() ([]dto.ActivityDTO, error) {
	var activities []models.Activity
	if err := database.DB.Find(&activities).Error; err != nil {
		return nil, err
	}
	
	var dtos []dto.ActivityDTO
	for _, a := range activities {
		dtos = append(dtos, MapActivityToDTO(a))
	}
	return dtos, nil
}

func CreateActivity(input dto.ActivityDTO) (dto.ActivityDTO, error) {
	activity := MapDTOToActivity(input)
	err := database.DB.Create(&activity).Error
	return MapActivityToDTO(activity), err
}

func UpdateActivity(id string, input dto.ActivityDTO) (dto.ActivityDTO, error) {
	var activity models.Activity
	// Note: using ID as primary key or ActivityID?
	// Frontend sends `id` string (e.g. "act1") which is ActivityID.
	if err := database.DB.Where("activity_id = ?", id).First(&activity).Error; err != nil {
		return dto.ActivityDTO{}, err
	}
	
	updated := MapDTOToActivity(input)
	updated.ID = activity.ID // preserve GORM primary key
	updated.CreatedAt = activity.CreatedAt
	
	if err := database.DB.Save(&updated).Error; err != nil {
		return dto.ActivityDTO{}, err
	}
	return MapActivityToDTO(updated), nil
}

func DeleteActivity(id string) error {
	return database.DB.Where("activity_id = ?", id).Delete(&models.Activity{}).Error
}

// --- DESTINATIONS ---

func GetDestinations() ([]dto.DestinationDTO, error) {
	var destinations []models.Destination
	if err := database.DB.Find(&destinations).Error; err != nil {
		return nil, err
	}
	
	var dtos []dto.DestinationDTO
	for _, d := range destinations {
		dtos = append(dtos, MapDestinationToDTO(d))
	}
	return dtos, nil
}

func CreateDestination(input dto.DestinationDTO) (dto.DestinationDTO, error) {
	dest := MapDTOToDestination(input)
	err := database.DB.Create(&dest).Error
	return MapDestinationToDTO(dest), err
}

func UpdateDestination(id string, input dto.DestinationDTO) (dto.DestinationDTO, error) {
	var dest models.Destination
	if err := database.DB.First(&dest, id).Error; err != nil {
		return dto.DestinationDTO{}, err
	}
	
	updated := MapDTOToDestination(input)
	updated.ID = dest.ID
	updated.CreatedAt = dest.CreatedAt
	
	if err := database.DB.Save(&updated).Error; err != nil {
		return dto.DestinationDTO{}, err
	}
	return MapDestinationToDTO(updated), nil
}

func DeleteDestination(id string) error {
	return database.DB.Delete(&models.Destination{}, id).Error
}

// --- TOURISM INFO & FACILITIES ---

func GetTourismInfo() (dto.TourismInfoDTO, error) {
	var info models.TourismInfo
	err := database.DB.Order("id asc").First(&info).Error
	if err != nil {
		// Return default Bukit Kasih visitor information if table is empty
		return dto.TourismInfoDTO{
			OperationalDays:  "Setiap Hari",
			OperationalHours: "08:00 - 18:00 WITA",
			TicketPrice:      "Rp 5.000 / orang",
			TicketNote:       "(Belum termasuk parkir)",
			ParkingMotor:     "Motor: Rp 3.000",
			ParkingCar:       "Mobil: Rp 5.000",
			LocationName:     "Kanonang, Kawangkoan",
			LocationRegion:   "Kab. Minahasa, Sulut",
			Tip1Title:        "Gunakan Sepatu yang Nyaman",
			Tip1Desc:         "Anda akan mendaki sekitar 2.400 anak tangga. Hindari sandal tipis atau sepatu hak tinggi.",
			Tip2Title:        "Bawa Pakaian Hangat",
			Tip2Desc:         "Lokasi bukit berada di ketinggian ~800 mdpl. Cuaca bisa menjadi dingin dan berkabut terutama di sore hari.",
			Tip3Title:        "Bawa Botol Minum",
			Tip3Desc:         "Jaga hidrasi Anda selama pendakian. Tersedia warung kecil di sepanjang jalan, namun membawa air minum sendiri sangat disarankan.",
		}, nil
	}
	return dto.TourismInfoDTO{
		ID:               info.ID,
		OperationalDays:  info.OperationalDays,
		OperationalHours: info.OperationalHours,
		TicketPrice:      info.TicketPrice,
		TicketNote:       info.TicketNote,
		ParkingMotor:     info.ParkingMotor,
		ParkingCar:       info.ParkingCar,
		LocationName:     info.LocationName,
		LocationRegion:   info.LocationRegion,
		Tip1Title:        info.Tip1Title,
		Tip1Desc:         info.Tip1Desc,
		Tip2Title:        info.Tip2Title,
		Tip2Desc:         info.Tip2Desc,
		Tip3Title:        info.Tip3Title,
		Tip3Desc:         info.Tip3Desc,
	}, nil
}

func UpdateTourismInfo(input dto.TourismInfoDTO) (dto.TourismInfoDTO, error) {
	var info models.TourismInfo
	err := database.DB.Order("id asc").First(&info).Error
	if err != nil {
		info = models.TourismInfo{}
	}

	info.OperationalDays = input.OperationalDays
	info.OperationalHours = input.OperationalHours
	info.TicketPrice = input.TicketPrice
	info.TicketNote = input.TicketNote
	info.ParkingMotor = input.ParkingMotor
	info.ParkingCar = input.ParkingCar
	info.LocationName = input.LocationName
	info.LocationRegion = input.LocationRegion
	info.Tip1Title = input.Tip1Title
	info.Tip1Desc = input.Tip1Desc
	info.Tip2Title = input.Tip2Title
	info.Tip2Desc = input.Tip2Desc
	info.Tip3Title = input.Tip3Title
	info.Tip3Desc = input.Tip3Desc

	if info.ID == 0 {
		err = database.DB.Create(&info).Error
	} else {
		err = database.DB.Save(&info).Error
	}
	if err != nil {
		return dto.TourismInfoDTO{}, err
	}

	input.ID = info.ID
	return input, nil
}

func GetTourismFacilities() ([]dto.TourismFacilityDTO, error) {
	var list []models.TourismFacility
	if err := database.DB.Order("id asc").Find(&list).Error; err != nil {
		return nil, err
	}
	var dtos []dto.TourismFacilityDTO
	for _, f := range list {
		dtos = append(dtos, dto.TourismFacilityDTO{
			ID:          f.ID,
			Title:       f.Title,
			Description: f.Description,
			ImageURL:    f.ImageURL,
			Badge:       f.Badge,
			ColSpan:     f.ColSpan,
		})
	}
	return dtos, nil
}

func CreateTourismFacility(input dto.TourismFacilityDTO) (dto.TourismFacilityDTO, error) {
	colSpan := input.ColSpan
	if colSpan == "" {
		colSpan = "small"
	}
	f := models.TourismFacility{
		Title:       input.Title,
		Description: input.Description,
		ImageURL:    input.ImageURL,
		Badge:       input.Badge,
		ColSpan:     colSpan,
	}
	if err := database.DB.Create(&f).Error; err != nil {
		return dto.TourismFacilityDTO{}, err
	}
	input.ID = f.ID
	input.ColSpan = f.ColSpan
	return input, nil
}

func UpdateTourismFacility(id string, input dto.TourismFacilityDTO) (dto.TourismFacilityDTO, error) {
	var f models.TourismFacility
	if err := database.DB.First(&f, id).Error; err != nil {
		return dto.TourismFacilityDTO{}, err
	}
	f.Title = input.Title
	f.Description = input.Description
	f.ImageURL = input.ImageURL
	f.Badge = input.Badge
	if input.ColSpan != "" {
		f.ColSpan = input.ColSpan
	}
	if err := database.DB.Save(&f).Error; err != nil {
		return dto.TourismFacilityDTO{}, err
	}
	input.ID = f.ID
	return input, nil
}

func DeleteTourismFacility(id string) error {
	return database.DB.Delete(&models.TourismFacility{}, id).Error
}
