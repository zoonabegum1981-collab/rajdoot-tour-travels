export const FALLBACK_PACKAGES = [
  {
    id: "pkg-kashmir", title: "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam",
    region: "kashmir-ladakh", duration: "5 Nights / 6 Days", price_inr: 18500,
    price_note: "per person (min 2 pax)", badge: "Top Rated",
    highlights: ["Dal Lake Shikara Stay", "Gulmarg Gondola Ride", "Betaab Valley & Aru Tour", "24/7 Dedicated Chauffeur"],
    image_url: "https://images.pexels.com/photos/35255985/pexels-photo-35255985.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "pkg-ladakh", title: "Ladakh High Altitude Odyssey & Nubra Valley",
    region: "kashmir-ladakh", duration: "6 Nights / 7 Days", price_inr: 24999,
    price_note: "per person with 4x4 Cab", badge: "Adventure Pick",
    highlights: ["Khardung La Pass (18,380 ft)", "Pangong Tso Camping", "Double-humped Camel Safari", "Oxygen Support Onboard"],
    image_url: "https://images.pexels.com/photos/32909850/pexels-photo-32909850.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "pkg-manali", title: "Manali Snow Escapes & Solang Valley Adventure",
    region: "himachal", duration: "4 Nights / 5 Days", price_inr: 12800,
    price_note: "per person", badge: "Bestseller",
    highlights: ["Atal Tunnel Crossing", "Solang Valley Paragliding", "Old Manali Cafes & Waterfalls", "Delhi / Chandigarh Cab Pickup"],
    image_url: "https://images.pexels.com/photos/6149892/pexels-photo-6149892.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "pkg-shimla", title: "Shimla & Kufri Colonial Heritage Circuit",
    region: "himachal", duration: "3 Nights / 4 Days", price_inr: 9999,
    price_note: "per person", badge: "Weekend Getaway",
    highlights: ["The Ridge & Mall Road", "Kufri Snow Point", "Jakhu Temple Ropeway", "Comfort Cab Transfers"],
    image_url: "https://images.pexels.com/photos/39907505/pexels-photo-39907505.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "pkg-vaishnodevi", title: "Maa Vaishno Devi Yatra with Patnitop Retreat",
    region: "spiritual", duration: "3 Nights / 4 Days", price_inr: 8500,
    price_note: "per person ex-Jammu / Katra", badge: "Spiritual Journey",
    highlights: ["VIP Darshan Assistance", "Helicopter Booking Support", "Jammu Tawi / Airport Pickup", "Patnitop Pine Hills Tour"],
    image_url: "https://images.unsplash.com/photo-1759262987751-422c91923354?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  },
  {
    id: "pkg-goa", title: "Goa Coastal Luxury & Sun-Drenched Shores",
    region: "goa", duration: "4 Nights / 5 Days", price_inr: 15400,
    price_note: "per person", badge: "Tropical Haven",
    highlights: ["Private Beachside Cabana", "Dudhsagar Waterfalls Safari", "Mandovi Sunset Cruise", "Airport Chauffeur Transfer"],
    image_url: "https://images.pexels.com/photos/10898888/pexels-photo-10898888.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
];

export const FALLBACK_FLEET = [
  {
    id: "fleet-sedan", category: "Prime Executive Sedan",
    models: "Maruti Dzire / Honda Amaze / Hyundai Aura",
    capacity: "4 Passengers + 1 Chauffeur | 2 Large Bags",
    per_km_rate: 12, per_km_label: "Rs 12 / km",
    day_package_rate: "Rs 2,400 / day (250 km included)",
    features: ["AC with climate control", "Trained mountain driver", "Bottled water & charging points", "Fastag enabled"],
    recommended_for: "Couples, small families, airport transfers, Jammu-Katra-Amritsar runs",
    image_url: "https://images.pexels.com/photos/30830617/pexels-photo-30830617.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "fleet-suv", category: "Luxury Tourer SUV",
    models: "Toyota Innova Crysta / Mahindra Scorpio-N",
    capacity: "6-7 Passengers + 1 Chauffeur | 4 Large Bags",
    per_km_rate: 18, per_km_label: "Rs 18 / km",
    day_package_rate: "Rs 3,800 / day (250 km included)",
    features: ["Captain seats & high ground clearance", "Rear AC vents & recline comfort", "Hill-driving certified driver", "Roof luggage carrier on request"],
    recommended_for: "Manali, Leh-Ladakh, Kashmir circuits, family vacations",
    image_url: "https://images.pexels.com/photos/27692129/pexels-photo-27692129.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
  },
  {
    id: "fleet-tempo", category: "Royal Luxury Tempo Traveller",
    models: "Force Urbania / Luxury 12 & 17 Seater",
    capacity: "12 to 17 Passengers | 10+ Large Bags",
    per_km_rate: 26, per_km_label: "Rs 26 / km",
    day_package_rate: "Rs 6,200 / day (250 km included)",
    features: ["Push-back Maharaja recliner seats", "LED TV & surround sound", "Individual AC vents & USB ports", "Dedicated co-driver on long trips"],
    recommended_for: "Corporate offsites, wedding groups, large family yatras",
    image_url: "https://images.unsplash.com/photo-1535655685871-dc8158ff167e?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
  },
];

export const REGIONS = [
  { id: "all", label: "All Packages" },
  { id: "kashmir-ladakh", label: "Kashmir & Ladakh" },
  { id: "himachal", label: "Himachal Escapes" },
  { id: "spiritual", label: "Spiritual Yatras" },
  { id: "goa", label: "Goa Beach" },
];

export const DESTINATIONS_MARQUEE = [
  "SRINAGAR", "GULMARG", "LADAKH", "MANALI", "SHIMLA", "PAHALGAM",
  "VAISHNO DEVI", "DHARAMSHALA", "DALHOUSIE", "NUBRA VALLEY", "GOA", "SPITI VALLEY",
];

export const TRUST_METRICS = [
  { label: "Happy Travellers Guided", value: "18,400+" },
  { label: "On-Time Mountain Rides", value: "99.8%" },
  { label: "Verified Commercial Cabs", value: "120+" },
  { label: "Traveller Rating", value: "4.9 / 5.0" },
];

export const TESTIMONIALS = [
  {
    name: "Dr. Amitav Sen, Kolkata",
    trip: "Kashmir Family Odyssey (6 Days)",
    quote: "Rajdoot Tour & Travels made our first Kashmir trip effortless. Our driver drove through heavy snowfall near Gulmarg with extreme skill. Transparent billing, spotless Innova, and continuous WhatsApp check-ins.",
    rating: 5,
  },
  {
    name: "Pooja & Rohan Mehra, Delhi",
    trip: "Chandigarh to Manali-Solang Weekend",
    quote: "Booked on WhatsApp within 10 minutes. The cab arrived 15 minutes before time at Chandigarh station. No surge pricing, and the driver recommended the best authentic dhabas on the route. Highly recommended!",
    rating: 5,
  },
  {
    name: "Sunil Vashisth, Ludhiana",
    trip: "Katra Vaishno Devi Yatra with Elderly Parents",
    quote: "Special care was given to my parents. The driver helped with battery car tickets at Katra and waited patiently. Calling +917006838176 connects directly to the owner without any IVR hassle.",
    rating: 5,
  },
];

export const HERO_IMAGE =
  "https://images.unsplash.com/photo-1723065456699-dcbf1f55c974?crop=entropy&cs=srgb&fm=jpg&q=85&w=2200";

export const HIGHWAY_IMAGE =
  "https://images.unsplash.com/photo-1624256384218-e7a56d570e83?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200";

export const inr = (n) => `Rs ${Number(n).toLocaleString("en-IN")}`;
