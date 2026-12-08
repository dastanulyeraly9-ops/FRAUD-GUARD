
import json
import os
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.metrics import (
    confusion_matrix,
    precision_recall_curve
)

# Results folder
os.makedirs("results/graphs", exist_ok=True)

# Load test results
df = pd.read_csv("results/test_comparison.csv")

# 1. MODEL COMPARISON
metrics = ["Precision", "Recall", "F1", "PR-AUC", "ROC-AUC"]

plt.figure(figsize=(12, 6))

df.set_index("Model")[metrics].plot(
    kind="bar",
    figsize=(12, 6),
    width=0.8
)

plt.title("Fraud Detection Models Performance Comparison")
plt.ylabel("Score")
plt.xlabel("Models")
plt.ylim(0, 1.05)
plt.xticks(rotation=0)
plt.legend(loc="lower right")
plt.tight_layout()

plt.savefig(
    "results/graphs/model_comparison.png",
    dpi=300
)
plt.close()


# 2. XGBOOST CONFUSION MATRIX
X_test, y_test = joblib.load("results/test_data.joblib")

model = joblib.load("results/models/XGBoost.joblib")

with open("results/best_threshold.json", "r") as file:
    threshold = json.load(file)["threshold"]

probabilities = model.predict_proba(X_test)[:, 1]

predictions = (probabilities >= threshold).astype(int)

cm = confusion_matrix(y_test, predictions)

plt.figure(figsize=(7, 5))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=["Normal", "Fraud"],
    yticklabels=["Normal", "Fraud"]
)

plt.title("XGBoost Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()

plt.savefig(
    "results/graphs/confusion_matrix.png",
    dpi=300
)
plt.close()


# 3. XGBOOST PRECISION-RECALL CURVE
precision, recall, _ = precision_recall_curve(
    y_test,
    probabilities
)

plt.figure(figsize=(8, 6))

plt.plot(
    recall,
    precision,
    label="XGBoost"
)

plt.title("XGBoost Precision-Recall Curve")
plt.xlabel("Recall")
plt.ylabel("Precision")
plt.grid(alpha=0.3)
plt.legend()
plt.tight_layout()

plt.savefig(
    "results/graphs/precision_recall.png",
    dpi=300
)
plt.close()


print("\nALL GRAPHS CREATED SUCCESSFULLY!")

print("\nGenerated files:")
print("1. results/graphs/model_comparison.png")
print("2. results/graphs/confusion_matrix.png")
print("3. results/graphs/precision_recall.png")
