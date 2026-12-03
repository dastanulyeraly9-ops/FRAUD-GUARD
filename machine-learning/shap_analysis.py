
import pandas as pd
import shap
import joblib
import matplotlib.pyplot as plt
import os

os.makedirs("results/graphs", exist_ok=True)

model = joblib.load("results/models/XGBoost.joblib")
X_test, y_test = joblib.load("results/test_data.joblib")

sample = X_test.sample(1000, random_state=42)

explainer = shap.TreeExplainer(model)
shap_values = explainer.shap_values(sample)

# SHAP summary plot
shap.summary_plot(
    shap_values,
    sample,
    show=False
)
plt.tight_layout()
plt.savefig("results/graphs/shap_summary.png", bbox_inches="tight")
plt.close()

# Feature importance
shap.summary_plot(
    shap_values,
    sample,
    plot_type="bar",
    show=False
)
plt.tight_layout()
plt.savefig("results/graphs/shap_importance.png", bbox_inches="tight")
plt.close()

print("SHAP ANALYSIS COMPLETED!")
print("GRAPHS SAVED SUCCESSFULLY!")
