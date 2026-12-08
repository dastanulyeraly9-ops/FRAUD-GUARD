
import shap
import numpy as np
import pandas as pd
import joblib
import json

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(title="FRAUD GUARD AI")



# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "https://fraud-guard-iota.vercel.app",
        "https://fraud-guard-new.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Модельді жүктеу
model = joblib.load("results/models/XGBoost.joblib")

# Тест деректері
X_test, y_test = joblib.load("results/test_data.joblib")

# Threshold
with open("results/best_threshold.json") as f:
    threshold = json.load(f)["threshold"]


# SHAP және ағаштарды кэштеу
explainer = None
tree_dumps = None


def get_explainer():
    global explainer

    if explainer is None:
        explainer = shap.TreeExplainer(model)

    return explainer


def get_tree_dumps():
    global tree_dumps

    if tree_dumps is None:
        booster = model.get_booster()
        raw_trees = booster.get_dump(dump_format="json")

        tree_dumps = [
            json.loads(tree)
            for tree in raw_trees
        ]

    return tree_dumps


# Бір ағаштың нақты өткен жолын анықтау
def trace_tree(tree, row, feature_names):

    node = tree
    path = []

    while "leaf" not in node:

        feature = node["split"]
        threshold_value = float(node["split_condition"])

        # f0, f1 сияқты атауларды баған атауына ауыстыру
        if feature.startswith("f") and feature[1:].isdigit():
            feature_index = int(feature[1:])
            feature_name = feature_names[feature_index]
        else:
            feature_name = feature

        feature_value = float(row[feature_name])

        yes_child = next(
            child for child in node["children"]
            if child["nodeid"] == node["yes"]
        )

        no_child = next(
            child for child in node["children"]
            if child["nodeid"] == node["no"]
        )

        missing_child = next(
            child for child in node["children"]
            if child["nodeid"] == node["missing"]
        )

        if pd.isna(feature_value):
            selected_child = missing_child
            decision = "Missing"
            condition = "Мән жоқ"
        elif feature_value < threshold_value:
            selected_child = yes_child
            decision = "Иә"
            condition = f"{feature_name} < {threshold_value:.6f}"
        else:
            selected_child = no_child
            decision = "Жоқ"
            condition = f"{feature_name} >= {threshold_value:.6f}"

        path.append({
            "node_id": int(node["nodeid"]),
            "feature": feature_name,
            "feature_value": feature_value,
            "condition": condition,
            "threshold": threshold_value,
            "decision": decision,
            "next_node": int(selected_child["nodeid"])
        })

        node = selected_child

    return {
        "path": path,
        "leaf_value": float(node["leaf"]),
        "leaf_id": int(node["nodeid"])
    }


# Басты бет
@app.get("/")
def home():
    return {
        "status": "Жүйе жұмыс істеп тұр",
        "model": "XGBoost",
        "threshold": threshold
    }


# Транзакциялар тізімі
@app.get("/transactions")
def get_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    actual_class: int | None = Query(None, ge=0, le=1)
):

    positions = list(range(len(X_test)))

    if actual_class is not None:
        positions = [
            position
            for position in positions
            if int(y_test.iloc[position]) == actual_class
        ]

    total = len(positions)
    selected_positions = positions[skip:skip + limit]

    items = []

    for position in selected_positions:
        row = X_test.iloc[position]

        items.append({
            "id": position,
            "amount": float(row["Amount"]),
            "actual_class": int(y_test.iloc[position])
        })

    return {
        "items": items,
        "total": total
    }


# Бір транзакцияның мәліметтері
@app.get("/transactions/{transaction_id}")
def get_transaction(transaction_id: int):

    if transaction_id < 0 or transaction_id >= len(X_test):
        raise HTTPException(
            status_code=404,
            detail="Транзакция табылмады"
        )

    row = X_test.iloc[transaction_id]

    return {
        "id": transaction_id,
        "features": row.tolist(),
        "amount": float(row["Amount"]),
        "actual_class": int(y_test.iloc[transaction_id])
    }


# Кездейсоқ транзакция
@app.get("/sample")
def sample():

    row = X_test.sample(1)
    index = row.index[0]

    return {
        "features": row.iloc[0].tolist(),
        "amount": float(row.iloc[0]["Amount"]),
        "actual_class": int(y_test.loc[index])
    }


# Транзакцияны тексеру
@app.post("/predict")
def predict(data: dict):

    features = data.get("features")

    if features is None or len(features) != 30:
        raise HTTPException(
            status_code=400,
            detail="30 белгі қажет"
        )

    df = pd.DataFrame(
        [features],
        columns=X_test.columns
    )

    probability = float(
        model.predict_proba(df)[0][1]
    )

    raw_score = float(
        np.asarray(
            model.predict(df, output_margin=True)
        ).reshape(-1)[0]
    )

    prediction = int(probability >= threshold)

    return {
        "prediction": prediction,
        "result": "Алаяқтық" if prediction else "Қалыпты",
        "probability": round(probability * 100, 2),
        "threshold": round(threshold, 4),
        "raw_score": raw_score
    }


# Нақты транзакцияның толық түсіндірмесі
@app.get("/explain/{transaction_id}")
def explain_transaction(transaction_id: int):

    if transaction_id < 0 or transaction_id >= len(X_test):
        raise HTTPException(
            status_code=404,
            detail="Транзакция табылмады"
        )

    try:
        row = X_test.iloc[[transaction_id]]
        row_data = row.iloc[0]

        # 1. Нақты ағаштардың шешімдері
        trees = get_tree_dumps()

        tree_results = []

        for tree_index, tree in enumerate(trees):

            result = trace_tree(
                tree,
                row_data,
                list(X_test.columns)
            )

            tree_results.append({
                "tree_index": tree_index + 1,
                "path": result["path"],
                "leaf_id": result["leaf_id"],
                "leaf_value": result["leaf_value"]
            })

        # 2. Raw score
        raw_score = float(
            np.asarray(
                model.predict(row, output_margin=True)
            ).reshape(-1)[0]
        )

        # 3. Sigmoid формуласы
        calculated_probability = float(
            1 / (1 + np.exp(-np.clip(raw_score, -500, 500)))
        )

        # 4. Модельдің нақты ықтималдығы
        model_probability = float(
            model.predict_proba(row)[0][1]
        )

        prediction = int(
            model_probability >= threshold
        )

        # 5. SHAP түсіндірмесі
        current_explainer = get_explainer()
        explanation = current_explainer(row)

        values = np.asarray(explanation.values)

        if values.ndim == 3:
            shap_values = values[0, :, 1]
        else:
            shap_values = values.reshape(-1)

        base = np.asarray(explanation.base_values).reshape(-1)

        base_value = float(
            base[-1] if base.size > 1 else base[0]
        )

        features = []

        for index, feature_name in enumerate(X_test.columns):

            features.append({
                "name": str(feature_name),
                "value": float(row.iloc[0, index]),
                "shap_value": float(shap_values[index]),
                "direction": (
                    "fraud"
                    if shap_values[index] > 0
                    else "normal"
                )
            })

        features.sort(
            key=lambda item: abs(item["shap_value"]),
            reverse=True
        )

        # 6. Нәтиже
        return {
            "transaction_id": transaction_id,
            "actual_class": int(y_test.iloc[transaction_id]),

            "prediction": prediction,
            "result": "Алаяқтық" if prediction else "Қалыпты",

            "probability": round(model_probability * 100, 4),
            "threshold": round(threshold * 100, 4),

            "raw_score": raw_score,
            "calculated_probability": calculated_probability * 100,

            "formula": {
                "raw_score": raw_score,
                "expression": "P = 1 / (1 + e^(-raw_score))",
                "calculated_probability": calculated_probability
            },

            "tree_count": len(tree_results),
            "trees": tree_results,

            "base_value": base_value,
            "shap_sum": float(np.sum(shap_values)),
            "shap_output": float(base_value + np.sum(shap_values)),
            "output_type": "raw_log_odds",

            "features": features
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Талдау қатесі: {str(error)}"
        )
