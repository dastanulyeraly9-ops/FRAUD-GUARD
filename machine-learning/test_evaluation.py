
import pandas as pd
import numpy as np
import joblib
import os

from sklearn.metrics import (
    precision_recall_curve,
    precision_score,
    recall_score,
    f1_score,
    average_precision_score,
    roc_auc_score,
    confusion_matrix
)

os.makedirs("results", exist_ok=True)

val = pd.read_csv("results/validation_predictions.csv")
X_test, y_test = joblib.load("results/test_data.joblib")

models = {
    "Logistic Regression": "results/models/Logistic_Regression.joblib",
    "Random Forest": "results/models/Random_Forest.joblib",
    "XGBoost": "results/models/XGBoost.joblib",
    "CatBoost": "results/models/CatBoost.joblib"
}

results = []

for name, path in models.items():

    print(f"\nEvaluating {name}...")

    model = joblib.load(path)

    val_prob = val[name]

    precision, recall, thresholds = precision_recall_curve(
        val["actual"], val_prob
    )

    f1 = 2 * precision[:-1] * recall[:-1] / (
        precision[:-1] + recall[:-1] + 1e-10
    )

    threshold = thresholds[np.argmax(f1)]

    test_prob = model.predict_proba(X_test)[:, 1]

    predictions = (test_prob >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_test, predictions
    ).ravel()

    results.append({
        "Model": name,
        "Threshold": threshold,
        "Precision": precision_score(y_test, predictions),
        "Recall": recall_score(y_test, predictions),
        "F1": f1_score(y_test, predictions),
        "PR-AUC": average_precision_score(y_test, test_prob),
        "ROC-AUC": roc_auc_score(y_test, test_prob),
        "TN": tn,
        "FP": fp,
        "FN": fn,
        "TP": tp
    })

comparison = pd.DataFrame(results)

comparison.to_csv(
    "results/test_comparison.csv",
    index=False
)

print("\nFINAL TEST RESULTS")
print("==================")
print(comparison.round(4).to_string(index=False))

print("\nTEST EVALUATION COMPLETED!")
