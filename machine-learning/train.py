
import pandas as pd
import numpy as np
import joblib
import os

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    precision_score,
    recall_score,
    f1_score,
    average_precision_score,
    roc_auc_score
)

from xgboost import XGBClassifier
from catboost import CatBoostClassifier


# Create folders
os.makedirs("results/models", exist_ok=True)

# Load dataset
df = pd.read_csv("machine-learning/cleaned_creditcard.csv")

X = df.drop("Class", axis=1)
y = df["Class"]


# Train / Validation / Test: 60% / 20% / 20%

X_trainval, X_test, y_trainval, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

X_train, X_val, y_train, y_val = train_test_split(
    X_trainval,
    y_trainval,
    test_size=0.25,
    random_state=42,
    stratify=y_trainval
)


print("TRAIN:", X_train.shape)
print("VALIDATION:", X_val.shape)
print("TEST:", X_test.shape)


# Handle class imbalance
scale = (y_train == 0).sum() / (y_train == 1).sum()


# Define four models

models = {

    "Logistic Regression": Pipeline([
        ("scaler", StandardScaler()),
        ("model", LogisticRegression(
            class_weight="balanced",
            max_iter=1000
        ))
    ]),

    "Random Forest": RandomForestClassifier(
        n_estimators=150,
        max_depth=16,
        min_samples_leaf=2,
        class_weight="balanced_subsample",
        random_state=42,
        n_jobs=-1
    ),

    "XGBoost": XGBClassifier(
        n_estimators=300,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=scale,
        eval_metric="logloss",
        tree_method="hist",
        random_state=42,
        n_jobs=-1
    ),

    "CatBoost": CatBoostClassifier(
        iterations=500,
        depth=6,
        learning_rate=0.05,
        loss_function="Logloss",
        auto_class_weights="Balanced",
        random_seed=42,
        verbose=False,
        thread_count=-1,
        allow_writing_files=False
    )
}


results = []

validation_data = pd.DataFrame({
    "actual": y_val
})


# Train and evaluate models

for name, model in models.items():

    print(f"\nTraining: {name}")

    model.fit(X_train, y_train)

    probabilities = model.predict_proba(X_val)[:, 1]

    predictions = (probabilities >= 0.5).astype(int)

    results.append({

        "Model": name,

        "Precision": precision_score(
            y_val, predictions, zero_division=0
        ),

        "Recall": recall_score(
            y_val, predictions, zero_division=0
        ),

        "F1": f1_score(
            y_val, predictions, zero_division=0
        ),

        "PR-AUC": average_precision_score(
            y_val, probabilities
        ),

        "ROC-AUC": roc_auc_score(
            y_val, probabilities
        )
    })

    validation_data[name] = probabilities

    filename = name.replace(" ", "_") + ".joblib"

    joblib.dump(
        model,
        f"results/models/{filename}"
    )

    print("Saved:", filename)
    print("Completed:", name)


# Save validation results

comparison = pd.DataFrame(results)

comparison.to_csv(
    "results/model_comparison.csv",
    index=False
)

validation_data.to_csv(
    "results/validation_predictions.csv",
    index=False
)


# Save test dataset separately

joblib.dump(
    (X_test, y_test),
    "results/test_data.joblib"
)


print("\nMODEL COMPARISON:")
print(comparison.round(4).to_string(index=False))

print("\nALL FOUR MODELS TRAINED SUCCESSFULLY!")
