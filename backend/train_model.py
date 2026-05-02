import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import pickle
import os

# Load data
try:
    df = pd.read_csv('insurance.csv')
    print("Data loaded successfully.")
except FileNotFoundError:
    print("Error: insurance.csv not found.")
    exit(1)

# Preprocessing
# Encoding categorical variables
le_sex = LabelEncoder()
le_smoker = LabelEncoder()
le_region = LabelEncoder()

df['sex'] = le_sex.fit_transform(df['sex'])
df['smoker'] = le_smoker.fit_transform(df['smoker'])
df['region'] = le_region.fit_transform(df['region'])

# Features and Target
X = df.drop('charges', axis=1)
y = df['charges']

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Model 1: Linear Regression
print("\n" + "="*60)
print("Training Model 1: Linear Regression")
print("="*60)
model1 = LinearRegression()
model1.fit(X_train, y_train)

y_pred1 = model1.predict(X_test)
r2_1 = r2_score(y_test, y_pred1)
mae_1 = mean_absolute_error(y_test, y_pred1)
mse_1 = mean_squared_error(y_test, y_pred1)
rmse_1 = np.sqrt(mse_1)

print(f"R² Score: {r2_1:.4f} ({r2_1*100:.2f}%)")
print(f"Mean Absolute Error (MAE): ${mae_1:.2f}")
print(f"Root Mean Squared Error (RMSE): ${rmse_1:.2f}")
print(f"Mean Squared Error (MSE): ${mse_1:.2f}")

# Train Model 2: Random Forest
print("\n" + "="*60)
print("Training Model 2: Random Forest")
print("="*60)
model2 = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
model2.fit(X_train, y_train)

y_pred2 = model2.predict(X_test)
r2_2 = r2_score(y_test, y_pred2)
mae_2 = mean_absolute_error(y_test, y_pred2)
mse_2 = mean_squared_error(y_test, y_pred2)
rmse_2 = np.sqrt(mse_2)

print(f"R² Score: {r2_2:.4f} ({r2_2*100:.2f}%)")
print(f"Mean Absolute Error (MAE): ${mae_2:.2f}")
print(f"Root Mean Squared Error (RMSE): ${rmse_2:.2f}")
print(f"Mean Squared Error (MSE): ${mse_2:.2f}")

# Model Comparison
print("\n" + "="*60)
print("MODEL COMPARISON")
print("="*60)
print(f"{'Metric':<30} {'Linear Regression':<15} {'Random Forest':<15}")
print("-"*60)
print(f"{'R² Score':<30} {r2_1:.4f}{' '*10} {r2_2:.4f}")
print(f"{'MAE (Mean Absolute Error)':<30} ${mae_1:.2f}{' '*8} ${mae_2:.2f}")
print(f"{'RMSE (Root Mean Squared)':<30} ${rmse_1:.2f}{' '*8} ${rmse_2:.2f}")
print(f"{'MSE (Mean Squared Error)':<30} ${mse_1:.2f}{' '*5} ${mse_2:.2f}")
print("="*60)

# Determine better model
if r2_2 > r2_1:
    better_model = model2
    better_name = "Random Forest"
    better_r2 = r2_2
    print(f"\n✓ WINNER: Random Forest (R² = {r2_2:.4f})")
    print(f"  Random Forest is {((r2_2 - r2_1) / r2_1 * 100):.2f}% better than Linear Regression")
else:
    better_model = model1
    better_name = "Linear Regression"
    better_r2 = r2_1
    print(f"\n✓ WINNER: Linear Regression (R² = {r2_1:.4f})")
    print(f"  Linear Regression is {((r2_1 - r2_2) / r2_2 * 100):.2f}% better than Random Forest")

# Save the better model
model_path = 'best_model.pkl'
with open(model_path, 'wb') as f:
    pickle.dump(better_model, f)

print(f"\n✓ Best model ({better_name}) saved to {model_path}")
print("="*60 + "\n")

# Also save encoders if we want to be strict, but for now we'll rely on the manual mapping in main.py
# or we can update main.py to use these encoders if we saved them.
# For simplicity, we'll keep the manual mapping in main.py but ensure it matches:
# sex: female=0, male=1 (LabelEncoder usually does alphabetical)
# smoker: no=0, yes=1
# region: northeast=0, northwest=1, southeast=2, southwest=3

print("Mappings:")
print("Sex:", dict(zip(le_sex.classes_, le_sex.transform(le_sex.classes_))))
print("Smoker:", dict(zip(le_smoker.classes_, le_smoker.transform(le_smoker.classes_))))
print("Region:", dict(zip(le_region.classes_, le_region.transform(le_region.classes_))))
