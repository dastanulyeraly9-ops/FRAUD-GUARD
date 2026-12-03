import json
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import os

os.makedirs("results/graphs", exist_ok=True)

df = pd.read_csv("results/test_comparison.csv")

# 1. Model comparison
metrics = ["Precision", "Recall", "F1", "PR-AUC", "ROC-AUC"]

df.set_index("Model")[metrics].plot(
    kind="bar", figsize=(11, 6)
)
plt.title("Model Performance Comparison")
plt.ylabel("Score")
plt.ylim(0, 1.05)
plt.xticks(rotation=0)
plt.tight_layout()
plt.savefig("results/graphs/model_comparison.png")
plt.close()

# 2. Confusion Matrix
X_test, y_test = joblib.load("results/test_data.joblib")
model = joblib.load("results/models/XGBoost.joblib")
with open("results/best_threshold.json", "r") as file:
    threshold = json.load(file)["threshold"]

probabilities = model.predict_proba(X_test)[:, 1]
predictions = (probabilities >= threshold).astype(int)

from sklearn.metrics import confusion_matrix

cm = confusion_matrix(y_test, predictions)

sns.heatmap(
    cm, annot=True, fmt="d", cmap="Blues",
    xticklabels=["Normal", "Fraud"],
    yticklabels=["Normal", "Fraud"]
)
plt.title("XGBoost Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()
plt.savefig("results/graphs/confusion_matrix.png")
plt.close()

# 3. Precision-Recall Curve
from sklearn.metrics import precision_recall_curve

precision, recall, _ = precision_recall_curve(
    y_test, probabilities
)

plt.plot(recall, precision)
plt.title("XGBoost Precision-Recall Curve")
plt.xlabel("Recall")
plt.ylabel("Precision")
plt.grid()
plt.tight_layout()
plt.savefig("results/graphs/precision_recall.png")
plt.close()

print("ALL GRAPHS CREATED SUCCESSFULLY!")
