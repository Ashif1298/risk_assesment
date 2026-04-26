import os
import joblib
import shap
import pandas as pd
from typing import Tuple, List, Dict, Any

MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "ml")

# Global dict for lazy loading
_models = {}
_explainers = {}

def get_model(name: str):
    if name not in _models:
        path = os.path.join(MODEL_DIR, f"{name}.pkl")
        if os.path.exists(path):
            _models[name] = joblib.load(path)
        else:
            return None
    return _models[name]

def score_credit(X_df: pd.DataFrame, secured_flag: bool, collateral_value: float, outstanding_amount: float) -> Tuple[float, float, float, float]:
    model = get_model("credit_model")
    if not model:
        # Fallback dummy logic if model not found
        pd_val = 0.05
    else:
        pd_val = float(model.predict_proba(X_df)[0][1])

    # Rule-based LGD calculation
    sanction_amt = X_df['sanction_amount'].iloc[0]
    if secured_flag and sanction_amt > 0:
        coverage = collateral_value / sanction_amt
        lgd = max(0.0, 1.0 - coverage)
    else:
        lgd = 0.45  # Unsecured default LGD

    ead = outstanding_amount
    expected_loss = pd_val * lgd * ead
    return pd_val, lgd, ead, expected_loss

def explain_credit(X_df: pd.DataFrame) -> List[Dict[str, Any]]:
    model = get_model("credit_model")
    if not model:
        return [{"feature": "dummy_feature", "direction": "bad", "impact": 0.0}]

    if "credit_model" not in _explainers:
        _explainers["credit_model"] = shap.TreeExplainer(model)
        
    explainer = _explainers["credit_model"]
    shap_values = explainer.shap_values(X_df)
    
    # Process top 3 reasons
    feature_names = X_df.columns.tolist()
    # Handle single output vs multi-output SHAP formats
    if isinstance(shap_values, list):
        vals = shap_values[1][0]
    else:
        vals = shap_values[0]
        
    reasons = []
    for i, val in enumerate(vals):
        reasons.append({
            "feature": feature_names[i],
            "direction": "bad" if val > 0 else "good",
            "impact": float(val)
        })
    reasons.sort(key=lambda x: abs(x["impact"]), reverse=True)
    return reasons[:3]

def score_fraud(X_df: pd.DataFrame) -> Tuple[float, bool]:
    model = get_model("fraud_model")
    if not model:
        return 0.1, False
    
    # Isolation forest: -1 is anomaly, 1 is normal
    pred = model.predict(X_df)[0]
    score = float(model.decision_function(X_df)[0])
    # Normalize score somewhat for UI display if desired; default IF scores are negative for anomalies
    anomaly_score = -score 
    is_anomaly = bool(pred == -1)
    return anomaly_score, is_anomaly

def explain_fraud(X_df: pd.DataFrame) -> List[Dict[str, Any]]:
    model = get_model("fraud_model")
    if not model:
         return []
         
    if "fraud_model" not in _explainers:
        _explainers["fraud_model"] = shap.TreeExplainer(model)
        
    explainer = _explainers["fraud_model"]
    shap_values = explainer.shap_values(X_df)
    vals = shap_values[0]

    feature_names = X_df.columns.tolist()
    reasons = []
    for i, val in enumerate(vals):
        reasons.append({
            "feature": feature_names[i],
            "direction": "bad" if val < 0 else "good", # In IF, lower SHAP -> more anomalous
            "impact": float(val)
        })
    reasons.sort(key=lambda x: abs(x["impact"]), reverse=True)
    return reasons[:3]

def segment_customer(X_df: pd.DataFrame) -> str:
    model = get_model("segment_model")
    if not model:
        return "UNKNOWN"
        
    cluster_id = model.predict(X_df)[0]
    labels = {0: "LOW_RISK_STABLE", 1: "HIGH_GROWTH", 2: "STRESSED"}
    return labels.get(cluster_id, "OTHER")
