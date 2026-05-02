from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pickle
import numpy as np
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(title="Insurance Premium Prediction")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model Loading
model = None
try:
    model_path = os.path.join(os.path.dirname(__file__), "best_model.pkl")
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}")
    # print("Using dummy prediction for testing.")

class InsuranceInput(BaseModel):
    age: int
    sex: str
    bmi: float
    children: int
    smoker: str
    region: str

@app.get("/")
def read_root():
    return {"message": "Insurance Premium Prediction API"}

@app.post("/predict")
def predict(input_data: InsuranceInput):
    try:
        # Preprocessing
        # Mappings from training:
        # Sex: female=0, male=1
        # Smoker: no=0, yes=1
        # Region: northeast=0, northwest=1, southeast=2, southwest=3
        
        sex_val = 1 if input_data.sex.lower() == 'male' else 0
        smoker_val = 1 if input_data.smoker.lower() == 'yes' else 0
        
        region_map = {
            'northeast': 0,
            'northwest': 1,
            'southeast': 2,
            'southwest': 3
        }
        region_val = region_map.get(input_data.region.lower(), 3) # Default to southwest if unknown

        data = {
            'age': [input_data.age],
            'sex': [sex_val],
            'bmi': [input_data.bmi],
            'children': [input_data.children],
            'smoker': [smoker_val],
            'region': [region_val]
        }
            
        df = pd.DataFrame(data)
        
        prediction = model.predict(df)
        return {"prediction": float(prediction[0])}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
