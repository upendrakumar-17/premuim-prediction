import requests
import os

url = "https://raw.githubusercontent.com/stedy/Machine-Learning-with-R-datasets/master/insurance.csv"
output_path = "insurance.csv"

try:
    response = requests.get(url)
    response.raise_for_status()
    
    with open(output_path, "wb") as f:
        f.write(response.content)
    print(f"Dataset downloaded to {output_path}")
except Exception as e:
    print(f"Error downloading dataset: {e}")
