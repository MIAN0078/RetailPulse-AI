
import streamlit as st
import pandas as pd
import numpy as np
import joblib
import json
from pathlib import Path

# --------------------------------------------------
# PAGE CONFIGURATION
# --------------------------------------------------

st.set_page_config(
    page_title="RetailPulse AI",
    page_icon="📊",
    layout="wide"
)

BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = BASE_DIR / "models"

# --------------------------------------------------
# LOAD MODELS AND METADATA
# --------------------------------------------------

@st.cache_resource
def load_models():

    churn_model = joblib.load(
        MODELS_DIR / "gradient_boosting_churn_model.joblib"
    )

    segmentation_bundle = joblib.load(
        MODELS_DIR / "customer_segmentation_model.joblib"
    )

    revenue_model = joblib.load(
        MODELS_DIR / "revenue_forecasting_model.joblib"
    )

    with open(MODELS_DIR / "churn_model_metadata.json") as f:
        churn_metadata = json.load(f)

    with open(MODELS_DIR / "customer_segmentation_metadata.json") as f:
        segmentation_metadata = json.load(f)

    with open(MODELS_DIR / "revenue_model_metadata.json") as f:
        revenue_metadata = json.load(f)

    return (
        churn_model,
        segmentation_bundle,
        revenue_model,
        churn_metadata,
        segmentation_metadata,
        revenue_metadata
    )

try:
    (
        churn_model,
        segmentation_bundle,
        revenue_model,
        churn_metadata,
        segmentation_metadata,
        revenue_metadata
    ) = load_models()

except Exception as error:
    st.error(f"Model loading failed: {error}")
    st.stop()

# --------------------------------------------------
# SIDEBAR
# --------------------------------------------------

st.sidebar.title("📊 RetailPulse AI")

page = st.sidebar.radio(
    "Navigation",
    [
        "Dashboard Overview",
        "Churn Prediction",
        "Customer Segmentation",
        "Revenue Forecasting"
    ]
)

st.sidebar.divider()
st.sidebar.caption("Intelligent Retail Analytics Platform")
st.sidebar.caption("Machine Learning Powered")

# --------------------------------------------------
# DASHBOARD OVERVIEW
# --------------------------------------------------

if page == "Dashboard Overview":

    st.title("📊 RetailPulse AI")
    st.subheader(
        "Intelligent Customer Analytics & Revenue Prediction"
    )

    st.write(
        "An integrated machine learning platform for "
        "customer churn prediction, customer segmentation "
        "and daily revenue forecasting."
    )

    col1, col2, col3 = st.columns(3)

    with col1:
        st.metric("Trained ML Models", "3")

    with col2:
        st.metric(
            "Customers Analyzed",
            f"{segmentation_metadata['total_customers']:,}"
        )

    with col3:
        st.metric(
            "Customer Segments",
            segmentation_metadata["n_clusters"]
        )

    st.divider()

    st.subheader("Available Analytics Modules")

    c1, c2, c3 = st.columns(3)

    with c1:
        st.markdown("### 🔴 Churn Prediction")
        st.write(
            "Identify customers at risk of becoming inactive "
            "using the Gradient Boosting model."
        )

    with c2:
        st.markdown("### 🟢 Customer Segmentation")
        st.write(
            "Classify customers into meaningful business "
            "segments using RFM analysis and KMeans."
        )

    with c3:
        st.markdown("### 🔵 Revenue Forecasting")
        st.write(
            "Estimate daily eligible customer revenue "
            "using the tuned Random Forest model."
        )

    st.divider()

    st.subheader("Model Performance")

    performance = pd.DataFrame({
        "Model": [
            "Gradient Boosting - Churn",
            "KMeans - Segmentation",
            "Tuned Random Forest - Revenue"
        ],
        "Performance": [
            f"F1: {churn_metadata['test_churn_f1']:.4f}",
            f"{segmentation_metadata['n_clusters']} Clusters",
            f"R²: {revenue_metadata['test_metrics']['R2']:.4f}"
        ]
    })

    st.dataframe(performance, use_container_width=True, hide_index=True)

    st.caption(
        "Churn represents an operational inactivity proxy, "
        "not confirmed customer cancellation."
    )

# --------------------------------------------------
# CHURN PREDICTION
# --------------------------------------------------

elif page == "Churn Prediction":

    st.title("🔴 Customer Churn Prediction")

    st.write(
        "Enter customer activity and purchasing information "
        "to estimate future inactivity risk."
    )

    with st.form("churn_form"):

        col1, col2 = st.columns(2)

        with col1:
            recency = st.number_input(
                "Recency (days)",
                min_value=0,
                value=30
            )

            frequency = st.number_input(
                "Frequency (number of invoices)",
                min_value=1,
                value=5
            )

        with col2:
            monetary = st.number_input(
                "Monetary (total spending)",
                min_value=0.0,
                value=1000.0
            )

            total_quantity = st.number_input(
                "Total Quantity",
                min_value=1,
                value=20
            )

        churn_submit = st.form_submit_button(
            "Predict Churn Risk",
            use_container_width=True
        )

    if churn_submit:

        features = pd.DataFrame([{
            "Recency": recency,
            "Frequency": frequency,
            "Monetary": monetary,
            "TotalQuantity": total_quantity
        }])

        probability = churn_model.predict_proba(features)[0][1]

        threshold = churn_metadata["classification_threshold"]
        prediction = int(probability >= threshold)

        st.divider()
        st.subheader("Prediction Result")

        col1, col2 = st.columns(2)

        with col1:
            st.metric(
                "Churn Probability",
                f"{probability * 100:.2f}%"
            )

        with col2:
            if prediction == 1:
                st.error("High Churn Risk — Predicted Churned")
            else:
                st.success("Lower Churn Risk — Predicted Active")

        st.progress(float(probability))

        st.caption(
            f"Classification threshold: {threshold}. "
            "This prediction estimates inactivity during the "
            "historical 90-day prediction-window definition."
        )

# --------------------------------------------------
# CUSTOMER SEGMENTATION
# --------------------------------------------------

elif page == "Customer Segmentation":

    st.title("🟢 Customer Segmentation")

    st.write(
        "Enter customer RFM values to identify the "
        "corresponding customer segment."
    )

    with st.form("segmentation_form"):

        col1, col2, col3 = st.columns(3)

        with col1:
            seg_recency = st.number_input(
                "Recency (days)",
                min_value=0,
                value=30,
                key="seg_recency"
            )

        with col2:
            seg_frequency = st.number_input(
                "Frequency (invoices)",
                min_value=1,
                value=5,
                key="seg_frequency"
            )

        with col3:
            seg_monetary = st.number_input(
                "Monetary (total spending)",
                min_value=0.0,
                value=1000.0,
                key="seg_monetary"
            )

        segment_submit = st.form_submit_button(
            "Identify Customer Segment",
            use_container_width=True
        )

    if segment_submit:

        segment_features = pd.DataFrame([{
            "Recency": seg_recency,
            "Frequency": seg_frequency,
            "Monetary": seg_monetary
        }])

        feature_columns = segmentation_bundle["feature_columns"]
        log_features = segmentation_bundle["log_features"]

        segment_features = segment_features[feature_columns].copy()

        for column in log_features:
            segment_features[column] = np.log1p(
                segment_features[column]
            )

        scaled_features = segmentation_bundle["scaler"].transform(
            segment_features
        )

        cluster = int(
            segmentation_bundle["model"].predict(
                scaled_features
            )[0]
        )

        cluster_names = segmentation_bundle["cluster_names"]
        segment_name = cluster_names.get(
            str(cluster),
            f"Cluster {cluster}"
        )

        st.divider()
        st.subheader("Customer Segment Result")

        st.success(f"Identified Segment: {segment_name}")

        st.metric("Cluster Number", cluster)

        descriptions = {
            "At-Risk / Inactive":
                "Customers with low recent activity and comparatively low purchasing frequency.",
            "Champions / High-Value Loyal":
                "Customers with strong purchasing activity and high monetary value.",
            "Regular / Developing":
                "Customers with moderate recency, frequency and monetary value."
        }

        st.info(
            descriptions.get(
                segment_name,
                "Customer assigned to the predicted cluster."
            )
        )

# --------------------------------------------------
# REVENUE FORECASTING
# --------------------------------------------------

elif page == "Revenue Forecasting":

    st.title("🔵 Daily Revenue Forecasting")

    st.write(
        "Upload historical daily revenue data to generate "
        "a next-day rolling forecast."
    )

    st.info(
        "Upload a CSV containing a Date column and a Revenue column. "
        "The file should contain at least 29 consecutive daily records."
    )

    uploaded_file = st.file_uploader(
        "Upload Daily Revenue CSV",
        type=["csv"]
    )

    if uploaded_file is not None:

        try:
            history = pd.read_csv(uploaded_file)

            required_columns = ["Date", "Revenue"]

            if not all(col in history.columns for col in required_columns):
                st.error("CSV must contain Date and Revenue columns.")
                st.stop()

            history["Date"] = pd.to_datetime(
                history["Date"],
                errors="coerce"
            )

            history["Revenue"] = pd.to_numeric(
                history["Revenue"],
                errors="coerce"
            )

            history = history.dropna(
                subset=["Date", "Revenue"]
            ).sort_values("Date")

            history = history.groupby(
                "Date", as_index=False
            )["Revenue"].sum()

            if len(history) < 29:
                st.error("At least 29 daily records are required.")
                st.stop()

            if history["Date"].iloc[-1] - history["Date"].iloc[0] != pd.Timedelta(days=len(history)-1):
                st.error(
                    "Dates must be consecutive daily records "
                    "without missing calendar days."
                )
                st.stop()

            if not np.isfinite(history["Revenue"]).all():
                st.error("Revenue values must be finite.")
                st.stop()

            if (history["Revenue"] < 0).any():
                st.error("Revenue values cannot be negative.")
                st.stop()

            last_date = history["Date"].iloc[-1]
            next_date = last_date + pd.Timedelta(days=1)

            revenue_values = history["Revenue"].to_numpy(dtype=float)

            features = pd.DataFrame([{
                "Day": next_date.day,
                "Month": next_date.month,
                "Quarter": next_date.quarter,
                "DayOfWeek": next_date.dayofweek,
                "IsWeekend": int(next_date.dayofweek >= 5),
                "Lag_1": revenue_values[-1],
                "Lag_7": revenue_values[-7],
                "Lag_14": revenue_values[-14],
                "Lag_28": revenue_values[-28],
                "Rolling_Mean_7": np.mean(revenue_values[-7:]),
                "Rolling_Mean_28": np.mean(revenue_values[-28:])
            }])

            feature_columns = revenue_metadata["feature_columns"]
            features = features[feature_columns]

            forecast = float(
                revenue_model.predict(features)[0]
            )

            st.divider()
            st.subheader("Next-Day Revenue Forecast")

            col1, col2 = st.columns(2)

            with col1:
                st.metric(
                    "Forecast Date",
                    next_date.strftime("%d %B %Y")
                )

            with col2:
                st.metric(
                    "Predicted Revenue",
                    f"{forecast:,.2f}"
                )

            st.line_chart(
                history.set_index("Date")["Revenue"].tail(60)
            )

            st.caption(
                "This is a rolling one-step-ahead forecast. "
                "It uses actual historical revenue values as input."
            )

        except Exception as error:
            st.error(f"Forecasting error: {error}")

# --------------------------------------------------
# FOOTER
# --------------------------------------------------

st.divider()

st.caption(
    "RetailPulse AI | Machine Learning Analytics Platform"
)
