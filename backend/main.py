
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib
import json

app = FastAPI(title="FRAUD GUARD AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_methods=["*"],
    allow_headers=["*"]
)

model = joblib.load("results/models/XGBoost.joblib")
X_test, y_test = joblib.load("results/test_data.joblib")

with open("results/best_threshold.json") as f:
    threshold = json.load(f)["threshold"]

@app.get("/")
def home():
    return {"status": "Жүйе жұмыс істеп тұр"}

@app.get("/sample")
def sample():
    row = X_test.sample(1)
    index = row.index[0]

    return {
        "features": row.iloc[0].tolist(),
        "amount": float(row.iloc[0]["Amount"]),
        "actual_class": int(y_test.loc[index])
    }

@app.post("/predict")
def predict(data: dict):
    features = data["features"]

    if len(features) != 30:
        return {"error": "30 белгі қажет"}

    df = pd.DataFrame([features], columns=X_test.columns)
    probability = float(model.predict_proba(df)[0][1])
    prediction = int(probability >= threshold)

    return {
        "prediction": prediction,
        "result": "Алаяқтық" if prediction else "Қалыпты",
        "probability": round(probability * 100, 2),
        "threshold": round(threshold, 4)
    }
