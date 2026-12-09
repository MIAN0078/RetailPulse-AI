from datetime import date, timedelta
import numpy as np
import pandas as pd

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.ml.model_loader import (
    churn_model,
    segmentation_bundle,
    revenue_model,
    churn_metadata,
    revenue_metadata
)

from app.services.history_service import save_prediction

router = APIRouter(prefix="/api/v1", tags=["AI Predictions"])


class ChurnInput(BaseModel):
    Recency: float = Field(ge=0)
    Frequency: float = Field(ge=0)
    Monetary: float = Field(ge=0)
    TotalQuantity: float = Field(ge=0)


class SegmentationInput(BaseModel):
    Recency: float = Field(ge=0)
    Frequency: float = Field(ge=0)
    Monetary: float = Field(ge=0)


class RevenueDay(BaseModel):
    date: date
    revenue: float = Field(ge=0)


class RevenueInput(BaseModel):
    history: list[RevenueDay]


@router.post("/churn/predict")
def predict_churn(data: ChurnInput):
    try:
        input_data = data.model_dump()

        features = churn_metadata["features"]
        X = pd.DataFrame([input_data])[features]

        probability = float(churn_model.predict_proba(X)[0][1])
        threshold = float(churn_metadata["classification_threshold"])
        prediction = int(probability >= threshold)

        result = {
            "prediction": prediction,
            "label": "Churned" if prediction else "Active",
            "churn_probability": round(probability, 4),
            "threshold": threshold,
            "model": churn_metadata["model_name"]
        }

        save_prediction(
            prediction_type="churn",
            input_data=input_data,
            result=result
        )

        return result

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/segmentation/predict")
def predict_segmentation(data: SegmentationInput):
    try:
        input_data = data.model_dump()

        bundle = segmentation_bundle
        feature_columns = bundle["feature_columns"]

        row = pd.DataFrame(
            [[input_data[col] for col in feature_columns]],
            columns=feature_columns
        )

        for col in bundle["log_features"]:
            row[col] = np.log1p(row[col])

        scaled = bundle["scaler"].transform(row)
        cluster = int(bundle["model"].predict(scaled)[0])

        cluster_names = bundle["cluster_names"]
        name = cluster_names.get(
            str(cluster),
            cluster_names.get(cluster, "Unknown")
        )

        result = {
            "cluster": cluster,
            "segment": name,
            "model": "KMeans"
        }

        save_prediction(
            prediction_type="segmentation",
            input_data=input_data,
            result=result
        )

        return result

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/revenue/forecast")
def predict_revenue(data: RevenueInput):
    try:
        if len(data.history) < 29:
            raise HTTPException(
                status_code=400,
                detail="At least 29 daily revenue records are required."
            )

        history = pd.DataFrame([
            {"Date": item.date, "Revenue": item.revenue}
            for item in data.history
        ])

        history = history.sort_values("Date").reset_index(drop=True)

        if history["Date"].duplicated().any():
            raise HTTPException(
                status_code=400,
                detail="Duplicate dates found."
            )

        expected_dates = [
            history["Date"].iloc[0] + timedelta(days=i)
            for i in range(len(history))
        ]

        if history["Date"].tolist() != expected_dates:
            raise HTTPException(
                status_code=400,
                detail="Revenue dates must be consecutive."
            )

        values = history["Revenue"].astype(float)
        forecast_date = history["Date"].iloc[-1] + timedelta(days=1)

        features = {
            "Day": forecast_date.day,
            "Month": forecast_date.month,
            "Quarter": (forecast_date.month - 1) // 3 + 1,
            "DayOfWeek": forecast_date.weekday(),
            "IsWeekend": int(forecast_date.weekday() >= 5),
            "Lag_1": values.iloc[-1],
            "Lag_7": values.iloc[-7],
            "Lag_14": values.iloc[-14],
            "Lag_28": values.iloc[-28],
            "Rolling_Mean_7": values.tail(7).mean(),
            "Rolling_Mean_28": values.tail(28).mean()
        }

        columns = revenue_metadata["feature_columns"]
        X = pd.DataFrame([features])[columns]

        raw_prediction = float(revenue_model.predict(X)[0])

        result = {
            "forecast_date": forecast_date.isoformat(),
            "predicted_revenue": round(max(0.0, raw_prediction), 2),
            "raw_prediction": round(raw_prediction, 2),
            "model": revenue_metadata["model_name"],
            "forecast_type": "Rolling one-step-ahead"
        }

        save_prediction(
            prediction_type="revenue",
            input_data={
                "history_records": len(data.history),
                "last_historical_date": history["Date"].iloc[-1].isoformat(),
                "last_historical_revenue": float(values.iloc[-1])
            },
            result=result
        )

        return result

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
