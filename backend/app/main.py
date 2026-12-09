
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.ml.model_loader import (
    churn_metadata,
    segmentation_metadata,
    revenue_metadata
)

app = FastAPI(
    title="RetailPulse AI API",
    description="Customer Churn, Segmentation and Revenue Forecasting API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Welcome to RetailPulse AI API",
        "status": "running",
        "modules": [
            "Churn Prediction",
            "Customer Segmentation",
            "Revenue Forecasting"
        ]
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.get("/api/v1/models")
def models():
    return {
        "churn": churn_metadata["model_name"],
        "segmentation": segmentation_metadata["model_name"],
        "revenue": revenue_metadata["model_name"]
    }


from app.api.predictions import router
app.include_router(router)


from app.api.history import router as history_router
app.include_router(history_router)


from app.api.analytics import router as analytics_router
app.include_router(analytics_router)

from app.api.customers import router as customers_router
app.include_router(customers_router)

# Initialize persistent database tables on application startup.
from app.database.connection import Base, engine
from app.database import models as database_models

@app.on_event("startup")
def initialize_database():
    Base.metadata.create_all(bind=engine)
