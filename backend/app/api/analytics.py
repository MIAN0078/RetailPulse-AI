from collections import Counter
from fastapi import APIRouter
from app.services.history_service import get_prediction_history

router = APIRouter(
    prefix="/api/v1/analytics",
    tags=["Reports & Analytics"]
)


@router.get("/summary")
def analytics_summary():
    records = get_prediction_history(limit=500)

    type_counts = Counter()
    segment_counts = Counter()
    activity_counts = Counter()

    churned = 0
    active = 0
    revenue_values = []
    revenue_forecasts = []

    for record in records:
        prediction_type = record["prediction_type"]
        result = record["result"] or {}

        type_counts[prediction_type] += 1

        day = record["created_at"][:10]
        activity_counts[day] += 1

        if prediction_type == "churn":
            if result.get("label") == "Churned":
                churned += 1
            elif result.get("label") == "Active":
                active += 1

        elif prediction_type == "segmentation":
            segment = result.get("segment", "Unknown")
            segment_counts[segment] += 1

        elif prediction_type == "revenue":
            value = float(result.get("predicted_revenue", 0))
            revenue_values.append(value)

            revenue_forecasts.append({
                "date": result.get("forecast_date"),
                "predicted_revenue": value
            })

    churn_total = churned + active

    return {
        "total_predictions": len(records),

        "prediction_types": {
            "churn": type_counts["churn"],
            "segmentation": type_counts["segmentation"],
            "revenue": type_counts["revenue"]
        },

        "churn": {
            "churned": churned,
            "active": active,
            "total": churn_total,
            "churn_rate": round(
                (churned / churn_total * 100) if churn_total else 0,
                2
            )
        },

        "segments": [
            {"name": name, "count": count}
            for name, count in segment_counts.most_common()
        ],

        "revenue": {
            "forecast_count": len(revenue_values),
            "total_predicted": round(sum(revenue_values), 2),
            "average_prediction": round(
                sum(revenue_values) / len(revenue_values), 2
            ) if revenue_values else 0,
            "forecasts": revenue_forecasts
        },

        "activity": [
            {"date": day, "count": count}
            for day, count in sorted(activity_counts.items())[-7:]
        ],

        "records_analyzed": len(records),
        "record_limit": 500
    }
