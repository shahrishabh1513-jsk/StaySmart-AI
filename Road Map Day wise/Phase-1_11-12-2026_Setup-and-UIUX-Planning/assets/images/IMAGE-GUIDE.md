# Image guide: where every picture lives

Every image path is stored in the data (`data/sample-*.json` / `.csv`) and in the admin screens, so you can change them in three ways:

1. **Replace the file**: drop your photo in the same folder with the same name. The extension can be `.jpg .jpeg .png .webp .avif .svg`; the site tries them all automatically.
2. **Change the path** in `data/sample-hotels.json` / `sample-rooms.json` (fields `image`, `gallery`), or in the Hotel admin screens (Hotel profile and Rooms) and Super admin → Facilities.
3. **Use a CDN/other folder**: set `IMG_BASE` in `assets/js/config.js` (for example `https://cdn.example.com/staysmart/`).

Missing images fall back to `assets/images/*/default.svg`. Recommended sizes: hotel/gallery 1600×1000, room 1200×800, destination 1000×640, amenity 160×160 (square), banner 1920×560.

## Folder convention

```
assets/images/hotels/<hotel-slug>/cover.svg, 1.svg, 2.svg, 3.svg
assets/images/rooms/<hotel-slug>/<room-slug>-1.svg, -2.svg   (deluxe-room, premium-suite, royal-suite)
assets/images/amenities/<facility-slug>.svg
assets/images/destinations/<city-slug>.svg
assets/images/banners/banner-1.svg … banner-5.svg
assets/images/avatars/<user-id>.svg
```

## Hotels (cover + 3 gallery images each)

| Hotel | City | Folder |
|---|---|---|
| The Taj Mahal Palace | Mumbai | `assets/images/hotels/the-taj-mahal-palace/` |
| The Oberoi, Mumbai | Mumbai | `assets/images/hotels/the-oberoi-mumbai/` |
| The Leela Palace New Delhi | New Delhi | `assets/images/hotels/the-leela-palace-new-delhi/` |
| The Imperial | New Delhi | `assets/images/hotels/the-imperial/` |
| Rambagh Palace | Jaipur | `assets/images/hotels/rambagh-palace/` |
| Taj Lake Palace | Udaipur | `assets/images/hotels/taj-lake-palace/` |
| The Oberoi Udaivilas | Udaipur | `assets/images/hotels/the-oberoi-udaivilas/` |
| Umaid Bhawan Palace | Jodhpur | `assets/images/hotels/umaid-bhawan-palace/` |
| Suryagarh | Jaisalmer | `assets/images/hotels/suryagarh/` |
| Taj Exotica Resort & Spa | Goa | `assets/images/hotels/taj-exotica-resort-spa/` |
| W Goa | Goa | `assets/images/hotels/w-goa/` |
| Raheem Residency | Alappuzha | `assets/images/hotels/raheem-residency/` |
| Kumarakom Lake Resort | Kumarakom | `assets/images/hotels/kumarakom-lake-resort/` |
| Taj Malabar Resort & Spa | Kochi | `assets/images/hotels/taj-malabar-resort-spa/` |
| The Oberoi Amarvilas | Agra | `assets/images/hotels/the-oberoi-amarvilas/` |
| BrijRama Palace | Varanasi | `assets/images/hotels/brijrama-palace/` |
| Wildflower Hall, Shimla in the Himalayas | Shimla | `assets/images/hotels/wildflower-hall-shimla-in-the-himalayas/` |
| Aloha on the Ganges | Rishikesh | `assets/images/hotels/aloha-on-the-ganges/` |
| Windamere Hotel | Darjeeling | `assets/images/hotels/windamere-hotel/` |
| The Oberoi, Bengaluru | Bengaluru | `assets/images/hotels/the-oberoi-bengaluru/` |
| Lalitha Mahal Palace Hotel | Mysuru | `assets/images/hotels/lalitha-mahal-palace-hotel/` |
| Hyatt Regency Ahmedabad | Ahmedabad | `assets/images/hotels/hyatt-regency-ahmedabad/` |
| The House of MG | Ahmedabad | `assets/images/hotels/the-house-of-mg/` |
| The Oberoi Grand | Kolkata | `assets/images/hotels/the-oberoi-grand/` |
| Taj Falaknuma Palace | Hyderabad | `assets/images/hotels/taj-falaknuma-palace/` |
| ITC Grand Chola | Chennai | `assets/images/hotels/itc-grand-chola/` |
| Evolve Back Kamalapura Palace | Hampi | `assets/images/hotels/evolve-back-kamalapura-palace/` |
| Mayfair Waves | Puri | `assets/images/hotels/mayfair-waves/` |
| Rann Riders | Dasada | `assets/images/hotels/rann-riders/` |
