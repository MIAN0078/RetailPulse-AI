from pathlib import Path

import pandas as pd
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(
    prefix="/api/v1/customers",
    tags=["Customers"]
)

DATA_PATH = (
    Path(__file__).resolve().parents[3]
    / "data"
    / "processed"
    / "customer_segments.csv"
)


def load_customers():
    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="Customer dataset not found."
        )

    df = pd.read_csv(DATA_PATH)

    required_columns = [
        "Customer ID",
        "Recency",
        "Frequency",
        "Monetary",
        "LastPurchaseDate",
        "Cluster",
        "Segment"
    ]

    missing = [
        col for col in required_columns
        if col not in df.columns
    ]

    if missing:
        raise HTTPException(
            status_code=500,
            detail=f"Missing dataset columns: {missing}"
        )

    df = df[required_columns].copy()
    df["Customer ID"] = df["Customer ID"].astype(int)
    df["Recency"] = df["Recency"].astype(int)
    df["Frequency"] = df["Frequency"].astype(int)
    df["Monetary"] = df["Monetary"].astype(float)
    df["Cluster"] = df["Cluster"].astype(int)
    df["LastPurchaseDate"] = (
        df["LastPurchaseDate"].astype(str)
    )

    return df


def customer_to_dict(row):
    return {
        "customer_id": int(row["Customer ID"]),
        "recency": int(row["Recency"]),
        "frequency": int(row["Frequency"]),
        "monetary": round(float(row["Monetary"]), 2),
        "last_purchase_date": str(row["LastPurchaseDate"]),
        "cluster": int(row["Cluster"]),
        "segment": str(row["Segment"])
    }


@router.get("/")
def get_customers(
    search: str = Query(default="", max_length=100),
    segment: str = Query(default="", max_length=100),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100)
):
    df = load_customers()

    if search.strip():
        search_value = search.strip()
        df = df[
            df["Customer ID"].astype(str).str.contains(
                search_value,
                case=False,
                regex=False
            )
        ]

    if segment.strip():
        df = df[
            df["Segment"].str.lower() == segment.strip().lower()
        ]

    total = len(df)

    # Highest spending customers first
    df = df.sort_values(
        by="Monetary",
        ascending=False
    )

    start = (page - 1) * page_size
    end = start + page_size

    customers = [
        customer_to_dict(row)
        for _, row in df.iloc[start:end].iterrows()
    ]

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
        "customers": customers
    }


@router.get("/summary")
def get_customer_summary():
    df = load_customers()

    segment_counts = (
        df["Segment"]
        .value_counts()
        .to_dict()
    )

    return {
        "total_customers": int(len(df)),
        "total_orders": int(df["Frequency"].sum()),
        "total_monetary": round(float(df["Monetary"].sum()), 2),
        "average_monetary": round(float(df["Monetary"].mean()), 2),
        "average_recency": round(float(df["Recency"].mean()), 2),
        "segments": [
            {
                "name": str(name),
                "count": int(count)
            }
            for name, count in segment_counts.items()
        ]
    }


@router.get("/{customer_id}")
def get_customer_detail(customer_id: int):
    df = load_customers()

    customer = df[
        df["Customer ID"] == customer_id
    ]

    if customer.empty:
        raise HTTPException(
            status_code=404,
            detail="Customer not found."
        )

    return customer_to_dict(customer.iloc[0])
