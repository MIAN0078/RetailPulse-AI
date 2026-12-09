
import json
import joblib
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[3]
MODEL_DIR = BASE_DIR / "models"

def load_json(filename):
    with open(MODEL_DIR / filename, "r") as f:
        return json.load(f)

churn_model = joblib.load(
    MODEL_DIR / "gradient_boosting_churn_model.joblib"
)

segmentation_bundle = joblib.load(
    MODEL_DIR / "customer_segmentation_model.joblib"
)

revenue_model = joblib.load(
    MODEL_DIR / "revenue_forecasting_model.joblib"
)

churn_metadata = load_json("churn_model_metadata.json")
segmentation_metadata = load_json("customer_segmentation_metadata.json")
revenue_metadata = load_json("revenue_model_metadata.json")

print("All three ML models loaded successfully.")
