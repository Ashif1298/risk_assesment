import os
import pandas as pd
import numpy as np
import mlflow
import mlflow.sklearn
import joblib
from sklearn.cluster import KMeans

def main():
    mlflow.set_experiment("segmentation_model")

    np.random.seed(42)
    n_samples = 500
    
    X = pd.DataFrame({
        "sector_numeric": np.random.choice([0, 1, 2], n_samples),
        "turnover": np.random.uniform(1e6, 5e7, n_samples),
        "vintage_months": np.random.randint(6, 120, n_samples),
        "banking_surrogate_score": np.random.uniform(500, 900, n_samples)
    })

    with mlflow.start_run():
        params = {"n_clusters": 3, "random_state": 42}
        mlflow.log_params(params)

        model = KMeans(**params)
        model.fit(X)

        mlflow.sklearn.log_model(model, "model")

        out_dir = "../backend/app/ml"
        os.makedirs(out_dir, exist_ok=True)
        joblib.dump(model, os.path.join(out_dir, "segment_model.pkl"))
        print(f"Segment model trained and saved to {out_dir}")

if __name__ == "__main__":
    main()
