
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import os

df = pd.read_csv("machine-learning/creditcard.csv")

os.makedirs("results", exist_ok=True)

print("DATASET SIZE:", df.shape)
print("\nDATA TYPES:")
print(df.dtypes)

print("\nMISSING VALUES:", df.isnull().sum().sum())

print("\nDUPLICATES:", df.duplicated().sum())

print("\nCLASS DISTRIBUTION:")
print(df["Class"].value_counts())

print("\nCLASS PERCENTAGE:")
print((df["Class"].value_counts(normalize=True) * 100).round(3))

print("\nSTATISTICAL ANALYSIS:")
print(df[["Time", "Amount"]].describe())

plt.figure(figsize=(7, 5))
sns.countplot(data=df, x="Class")
plt.title("Normal vs Fraud Transactions")
plt.xlabel("Class (0 = Normal, 1 = Fraud)")
plt.ylabel("Count")
plt.savefig("results/class_distribution.png")
plt.show()

plt.figure(figsize=(8, 5))
sns.histplot(data=df, x="Amount", bins=50)
plt.title("Transaction Amount Distribution")
plt.xlabel("Amount")
plt.ylabel("Count")
plt.savefig("results/amount_distribution.png")
plt.show()

plt.figure(figsize=(8, 5))
sns.boxplot(data=df, x="Class", y="Amount")
plt.title("Transaction Amount by Class")
plt.savefig("results/amount_comparison.png")
plt.show()

print("\nEDA COMPLETED SUCCESSFULLY!")
