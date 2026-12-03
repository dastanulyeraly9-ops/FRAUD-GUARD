
import pandas as pd

df = pd.read_csv("machine-learning/creditcard.csv")

print("BEFORE CLEANING:", df.shape)

duplicates = df.duplicated().sum()
df = df.drop_duplicates()

print("REMOVED DUPLICATES:", duplicates)
print("AFTER CLEANING:", df.shape)
print("MISSING VALUES:", df.isnull().sum().sum())

print("\nCLASS DISTRIBUTION:")
print(df["Class"].value_counts())

df.to_csv("machine-learning/cleaned_creditcard.csv", index=False)

print("\nCLEANING COMPLETED SUCCESSFULLY!")
