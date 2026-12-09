
from app.database.connection import SessionLocal
from app.database.models import PredictionRecord

def save_prediction(prediction_type, input_data, result):
    db = SessionLocal()
    try:
        record = PredictionRecord(
            prediction_type=prediction_type,
            input_data=input_data,
            result=result
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "id": record.id,
            "prediction_type": record.prediction_type,
            "created_at": record.created_at.isoformat()
        }
    finally:
        db.close()

def get_prediction_history(limit=100):
    db = SessionLocal()
    try:
        records = (
            db.query(PredictionRecord)
            .order_by(PredictionRecord.id.desc())
            .limit(limit)
            .all()
        )

        return [
            {
                "id": r.id,
                "prediction_type": r.prediction_type,
                "input_data": r.input_data,
                "result": r.result,
                "created_at": r.created_at.isoformat()
            }
            for r in records
        ]
    finally:
        db.close()
