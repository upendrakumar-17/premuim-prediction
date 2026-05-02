import pickle
import sys
import os

try:
    with open('gradient_boosting_regressor_model.pkl', 'rb') as f:
        model = pickle.load(f)
    
    with open('../inspect_output.txt', 'w') as out:
        out.write(f"Type: {type(model)}\n")
        if hasattr(model, 'steps'):
            out.write("Pipeline Steps:\n")
            for step in model.steps:
                out.write(f"{step}\n")
        else:
            out.write("Not a pipeline.\n")
            if hasattr(model, 'n_features_in_'):
                out.write(f"Expected features: {model.n_features_in_}\n")
            if hasattr(model, 'feature_names_in_'):
                out.write(f"Feature names: {model.feature_names_in_}\n")
            
except Exception as e:
    with open('../inspect_output.txt', 'w') as out:
        out.write(f"Error: {e}\n")
