
import os
import pandas as pd
import shap
import joblib
import matplotlib.pyplot as plt

# Create output directory
os.makedirs("results/graphs", exist_ok=True)

# Load XGBoost model and test data
model = joblib.load("results/models/XGBoost.joblib")

X_test, y_test = joblib.load("results/test_data.joblib")

# Select 1000 samples for SHAP analysis
sample = X_test.sample(
    n=min(1000, len(X_test)),
    random_state=42
)

print("Calculating SHAP values...")

# Create SHAP explainer
explainer = shap.TreeExplainer(model)

shap_values = explainer.shap_values(sample)

# 1. SHAP SUMMARY PLOT
plt.figure()

shap.summary_plot(
    shap_values,
    sample,
    show=False,
    max_display=20
)

plt.title("XGBoost SHAP Summary Plot")
plt.tight_layout()

plt.savefig(
    "results/graphs/shap_summary.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# 2. SHAP FEATURE IMPORTANCE
plt.figure()

shap.summary_plot(
    shap_values,
    sample,
    plot_type="bar",
    show=False,
    max_display=20
)

plt.title("XGBoost SHAP Feature Importance")
plt.tight_layout()

plt.savefig(
    "results/graphs/shap_importance.png",
    dpi=300,
    bbox_inches="tight"
)

plt.close()


# 3. FEATURE IMPORTANCE CSV
importance = pd.DataFrame({
    "Feature": sample.columns,
    "Mean_SHAP_Value": abs(shap_values).mean(axis=0)
})

importance = importance.sort_values(
    by="Mean_SHAP_Value",
    ascending=False
)

importance.to_csv(
    "results/shap_feature_importance.csv",
    index=False
)

print("\nTOP 10 IMPORTANT FEATURES")
print("=========================")
print(importance.head(10).to_string(index=False))

print("\nSHAP ANALYSIS COMPLETED!")
print("GRAPHS SAVED SUCCESSFULLY!")
