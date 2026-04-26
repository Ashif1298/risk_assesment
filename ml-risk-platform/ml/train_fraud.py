import os
import pandas as pd
import numpy as np
import mlflow
import mlflow.sklearn
import joblib
from sklearn.ensemble import IsolationForest

def main():
    mlflow.set_experiment("fraud_anomaly_model")

    np.random.seed(42)
    n_samples = 1000
    
    X = pd.DataFrame({
        "txn_amount": np.random.exponential(50000, n_samples),
        "amount_vs_sanction": np.random.uniform(0.01, 1.2, n_samples),
        "channel_numeric": np.random.choice([0, 1, 2], n_samples),
        "outstanding_amount": np.random.uniform(1e5, 1.8e7, n_samples)
    })

    with mlflow.start_run():
        params = {"contamination": 0.05, "random_state": 42}
        mlflow.log_params(params)

        model = IsolationForest(**params)
        model.fit(X)

        mlflow.sklearn.log_model(model, "model")

        out_dir = "../backend/app/ml"
        os.makedirs(out_dir, exist_ok=True)
        joblib.dump(model, os.path.join(out_dir, "fraud_model.pkl"))
        print(f"Fraud model trained and saved to {out_dir}")

if __name__ == "__main__":
    main()
