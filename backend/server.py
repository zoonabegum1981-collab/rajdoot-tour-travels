import asyncio
import os
import uuid
import logging
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional, Annotated

from fastapi import FastAPI, APIRouter, HTTPException, Query
from pydantic import BaseModel, Field, ConfigDict, BeforeValidator
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------- ObjectId helpers
def _coerce_object_id(v):
    if isinstance(v, object) and type(v).__name__ == 'ObjectId':
        return str(v)
    return v

PyObjectId = Annotated[str, BeforeValidator(_coerce_object_id)]


class BaseDocument(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    id: PyObjectId = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")

    def to_mongo(self) -> dict:
        doc = self.model_dump(by_alias=True)
        for key, value in doc.items():
            if isinstance(value, datetime):
                doc[key] = value.isoformat()
        return doc

    @classmethod
    def from_mongo(cls, doc: dict):
        data = dict(doc)
        data["id"] = data.pop("_id", None) or data.get("id")
        return cls(**data)


# ---------------------------------------------------------------- Models
class Enquiry(BaseDocument):
    full_name: str
    phone: str
    service_type: str
    destination: str
    travel_date: Optional[str] = None
    passengers: int = 1
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EnquiryCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=10, max_length=20)
    service_type: str
    destination: str
    travel_date: Optional[str] = None
    passengers: int = 1
    notes: Optional[str] = None


INDEXES: dict = {
    "enquiries": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s): %s", collection, exc)


# ---------------------------------------------------------------- Seed data
SAMPLE_PACKAGES = [
    {
        "id": "pkg-kashmir", "title": "Kashmir Paradise: Srinagar, Gulmarg & Pahalgam",
        "region": "kashmir-ladakh", "duration": "5 Nights / 6 Days", "price_inr": 18500,
        "price_note": "per person (min 2 pax)", "badge": "Top Rated",
        "highlights": ["Dal Lake Shikara Stay", "Gulmarg Gondola Ride", "Betaab Valley & Aru Tour", "24/7 Dedicated Chauffeur"],
        "image_url": "https://images.pexels.com/photos/35255985/pexels-photo-35255985.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "pkg-ladakh", "title": "Ladakh High Altitude Odyssey & Nubra Valley",
        "region": "kashmir-ladakh", "duration": "6 Nights / 7 Days", "price_inr": 24999,
        "price_note": "per person with 4x4 Cab", "badge": "Adventure Pick",
        "highlights": ["Khardung La Pass (18,380 ft)", "Pangong Tso Camping", "Double-humped Camel Safari", "Oxygen Support Onboard"],
        "image_url": "https://images.pexels.com/photos/32909850/pexels-photo-32909850.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "pkg-manali", "title": "Manali Snow Escapes & Solang Valley Adventure",
        "region": "himachal", "duration": "4 Nights / 5 Days", "price_inr": 12800,
        "price_note": "per person", "badge": "Bestseller",
        "highlights": ["Atal Tunnel Crossing", "Solang Valley Paragliding", "Old Manali Cafes & Waterfalls", "Delhi / Chandigarh Cab Pickup"],
        "image_url": "https://images.pexels.com/photos/6149892/pexels-photo-6149892.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "pkg-shimla", "title": "Shimla & Kufri Colonial Heritage Circuit",
        "region": "himachal", "duration": "3 Nights / 4 Days", "price_inr": 9999,
        "price_note": "per person", "badge": "Weekend Getaway",
        "highlights": ["The Ridge & Mall Road", "Kufri Snow Point", "Jakhu Temple Ropeway", "Comfort Cab Transfers"],
        "image_url": "https://images.pexels.com/photos/39907505/pexels-photo-39907505.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "pkg-vaishnodevi", "title": "Maa Vaishno Devi Yatra with Patnitop Retreat",
        "region": "spiritual", "duration": "3 Nights / 4 Days", "price_inr": 8500,
        "price_note": "per person ex-Jammu / Katra", "badge": "Spiritual Journey",
        "highlights": ["VIP Darshan Assistance", "Helicopter Booking Support", "Jammu Tawi / Airport Pickup", "Patnitop Pine Hills Tour"],
        "image_url": "https://images.unsplash.com/photo-1759262987751-422c91923354?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    },
    {
        "id": "pkg-goa", "title": "Goa Coastal Luxury & Sun-Drenched Shores",
        "region": "goa", "duration": "4 Nights / 5 Days", "price_inr": 15400,
        "price_note": "per person", "badge": "Tropical Haven",
        "highlights": ["Private Beachside Cabana", "Dudhsagar Waterfalls Safari", "Mandovi Sunset Cruise", "Airport Chauffeur Transfer"],
        "image_url": "https://images.pexels.com/photos/10898888/pexels-photo-10898888.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
]

SAMPLE_FLEET = [
    {
        "id": "fleet-sedan", "category": "Prime Executive Sedan",
        "models": "Maruti Dzire / Honda Amaze / Hyundai Aura",
        "capacity": "4 Passengers + 1 Chauffeur | 2 Large Bags",
        "per_km_rate": 12, "per_km_label": "Rs 12 / km",
        "day_package_rate": "Rs 2,400 / day (250 km included)",
        "features": ["AC with climate control", "Trained mountain driver", "Bottled water & charging points", "Fastag enabled"],
        "recommended_for": "Couples, small families, airport transfers, Jammu-Katra-Amritsar runs",
        "image_url": "https://images.pexels.com/photos/30830617/pexels-photo-30830617.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "fleet-suv", "category": "Luxury Tourer SUV",
        "models": "Toyota Innova Crysta / Mahindra Scorpio-N",
        "capacity": "6-7 Passengers + 1 Chauffeur | 4 Large Bags",
        "per_km_rate": 18, "per_km_label": "Rs 18 / km",
        "day_package_rate": "Rs 3,800 / day (250 km included)",
        "features": ["Captain seats & high ground clearance", "Rear AC vents & recline comfort", "Hill-driving certified driver", "Roof luggage carrier on request"],
        "recommended_for": "Manali, Leh-Ladakh, Kashmir circuits, family vacations",
        "image_url": "https://images.pexels.com/photos/27692129/pexels-photo-27692129.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    },
    {
        "id": "fleet-tempo", "category": "Royal Luxury Tempo Traveller",
        "models": "Force Urbania / Luxury 12 & 17 Seater",
        "capacity": "12 to 17 Passengers | 10+ Large Bags",
        "per_km_rate": 26, "per_km_label": "Rs 26 / km",
        "day_package_rate": "Rs 6,200 / day (250 km included)",
        "features": ["Push-back Maharaja recliner seats", "LED TV & surround sound", "Individual AC vents & USB ports", "Dedicated co-driver on long trips"],
        "recommended_for": "Corporate offsites, wedding groups, large family yatras",
        "image_url": "https://images.unsplash.com/photo-1535655685871-dc8158ff167e?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
    },
]


async def seed_catalog() -> None:
    try:
        if await db.packages.count_documents({}) == 0:
            await db.packages.insert_many([dict(p) for p in SAMPLE_PACKAGES])
            logger.info("Seeded %d tour packages", len(SAMPLE_PACKAGES))
        if await db.fleet.count_documents({}) == 0:
            await db.fleet.insert_many([dict(v) for v in SAMPLE_FLEET])
            logger.info("Seeded %d fleet vehicles", len(SAMPLE_FLEET))
    except Exception as exc:
        logger.error("seed_catalog failed: %s", exc)


# ---------------------------------------------------------------- App
app = FastAPI()
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "Rajdoot Tour & Travels API is running"}


@api_router.get("/packages")
async def get_packages():
    items = await db.packages.find({}, {"_id": 0}).to_list(100)
    return items or SAMPLE_PACKAGES


@api_router.get("/fleet")
async def get_fleet():
    items = await db.fleet.find({}, {"_id": 0}).to_list(100)
    return items or SAMPLE_FLEET


@api_router.post("/enquiries", response_model=Enquiry)
async def create_enquiry(input: EnquiryCreate):
    phone_digits = "".join(c for c in input.phone if c.isdigit())
    if len(phone_digits) < 10:
        raise HTTPException(status_code=422, detail="Please enter a valid 10-digit phone number")
    enquiry = Enquiry(**input.model_dump())
    result = await db.enquiries.insert_one(enquiry.to_mongo())
    if not result.inserted_id:
        raise HTTPException(status_code=500, detail="Could not save enquiry")
    return enquiry


@api_router.get("/enquiries")
async def get_enquiries(limit: int = Query(50, ge=1, le=200)):
    items = await db.enquiries.find({}, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(limit)
    return items


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_catalog()


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
