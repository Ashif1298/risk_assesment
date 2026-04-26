import os
import pandas as pd
import numpy as np
import xgboost as xgb
import mlflow
import mlflow.xgboost
import joblib
from sklearn.metrics import roc_auc_score

def main():
    mlflow.set_experiment("credit_pd_model")

    # Generate synthetic data for training
    np.random.seed(42)
    n_samples = 1000
    
    X = pd.DataFrame({
        "turnover": np.random.uniform(1e6, 5e7, n_samples),
        "vintage_months": np.random.randint(6, 120, n_samples),
        "banking_surrogate_score": np.random.uniform(500, 900, n_samples),
        "sanction_amount": np.random.uniform(5e5, 2e7, n_samples),
        "outstanding_amount": np.random.uniform(1e5, 1.8e7, n_samples),
        "secured_flag": np.random.choice([0, 1], n_samples),
        "collateral_coverage": np.random.uniform(0, 1.5, n_samples),
        "utilisation": np.random.uniform(0.1, 1.0, n_samples),
        "avg_repayment": np.random.uniform(10000, 500000, n_samples),
        "tenor_months": np.random.choice([12, 24, 36, 60], n_samples)
    })
    
    # Target proxy
    y = ((X["banking_surrogate_score"] < 650) | (X["utilisation"] > 0.85)).astype(int)

    with mlflow.start_run():
        params = {"objective": "binary:logistic", "max_depth": 3, "learning_rate": 0.1}
        mlflow.log_params(params)

        model = xgb.XGBClassifier(**params)
        model.fit(X, y)

        preds = model.predict_proba(X)[:, 1]
        auc = roc_auc_score(y, preds)
        mlflow.log_metric("train_auc", auc)

        mlflow.xgboost.log_model(model, "model")

        # Save locally for backend to pick up
        out_dir = "../backend/app/ml"
        os.makedirs(out_dir, exist_ok=True)
        joblib.dump(model, os.path.join(out_dir, "credit_model.pkl"))
        print(f"Credit model trained (AUC: {auc:.3f}) and saved to {out_dir}")

if __name__ == "__main__":
    main()
