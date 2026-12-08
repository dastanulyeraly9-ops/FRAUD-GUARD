
import pandas as pd
import numpy as np
import json

from sklearn.metrics import (
    precision_recall_curve,
    precision_score,
    recall_score,
    f1_score
)

df = pd.read_csv("results/validation_predictions.csv")

y = df["actual"]
probabilities = df["XGBoost"]

precision, recall, thresholds = precision_recall_curve(
    y, probabilities
)

f1 = 2 * precision[:-1] * recall[:-1] / (
    precision[:-1] + recall[:-1] + 1e-10
)

best_index = np.argmax(f1)
best_threshold = float(thresholds[best_index])

predictions = (probabilities >= best_threshold).astype(int)

print("\nXGBOOST THRESHOLD RESULTS")
print("-------------------------")
print("BEST THRESHOLD:", round(best_threshold, 4))
print("PRECISION:", round(precision_score(y, predictions), 4))
print("RECALL:", round(recall_score(y, predictions), 4))
print("F1-SCORE:", round(f1_score(y, predictions), 4))

with open("results/best_threshold.json", "w") as file:
    json.dump({"threshold": best_threshold}, file, indent=4)

print("\nTHRESHOLD OPTIMIZATION COMPLETED!")
