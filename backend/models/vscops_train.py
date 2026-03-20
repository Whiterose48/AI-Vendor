"""
V-SCOPS AI Training Pipeline
XGBoost + LightGBM Ensemble — auto fine-tune
รัน: python models/train.py
"""
import numpy as np
import pandas as pd
import json, joblib, os, warnings
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                              f1_score, roc_auc_score, classification_report)
import xgboost as xgb
import lightgbm as lgb
warnings.filterwarnings("ignore")

BASE_FEATURES = [
  "stock_level","daily_sales","sell_rate_per_hour",
  "hours_to_expiry","projected_sell_hours","expiry_gap",
  "traffic_factor","unit_price","base_margin","shelf_life_hours",
  "hour_of_day","day_of_week","is_weekend",
  "category_enc","contract_enc","traffic_enc",
]

def load_and_engineer(path="data/training_data.csv"):
  df = pd.read_csv(path)
  le_cat = LabelEncoder(); le_con = LabelEncoder(); le_tra = LabelEncoder()
  df["category_enc"] = le_cat.fit_transform(df["category"])
  df["contract_enc"] = le_con.fit_transform(df["contract_type"])
  df["traffic_enc"]  = le_tra.fit_transform(df["traffic_class"])
  # Engineered features
  df["expiry_ratio"]   = df["hours_to_expiry"] / df["shelf_life_hours"].clip(1)
  df["sell_coverage"]  = df["projected_sell_hours"] / df["hours_to_expiry"].clip(1)
  df["stock_velocity"] = df["stock_level"] / df["sell_rate_per_hour"].clip(0.001)
  df["margin_risk"]    = (1 - df["base_margin"]) / df["hours_to_expiry"].clip(1)
  features = BASE_FEATURES + ["expiry_ratio","sell_coverage","stock_velocity","margin_risk"]
  encoders = {"category":le_cat,"contract":le_con,"traffic":le_tra}
  return df, features, encoders

def evaluate(name, model, X_test, y_test):
  yp = model.predict(X_test)
  yb = model.predict_proba(X_test)[:,1]
  acc=accuracy_score(y_test,yp); pre=precision_score(y_test,yp,zero_division=0)
  rec=recall_score(y_test,yp,zero_division=0); f1=f1_score(y_test,yp,zero_division=0)
  auc=roc_auc_score(y_test,yb)
  print(f"\n{'═'*52}\n {name}\n{'═'*52}")
  print(f"  Accuracy : {acc*100:.2f}%  |  Precision: {pre:.4f}")
  print(f"  Recall   : {rec:.4f}  |  F1: {f1:.4f}  |  AUC: {auc:.4f}")
  print(classification_report(y_test,yp,target_names=["No Waste","Will Waste"]))
  return {"accuracy":round(acc,4),"precision":round(pre,4),"recall":round(rec,4),"f1":round(f1,4),"roc_auc":round(auc,4)}

def train():
  print("📦 Loading & engineering features...")
  df, features, encoders = load_and_engineer()
  X = df[features].values; y = df["will_waste"].values
  print(f"  Records: {len(df):,} | Waste rate: {y.mean():.1%} | Features: {len(features)}")

  # Split 70/10/20
  X_tmp,X_test,y_tmp,y_test = train_test_split(X,y,test_size=.20,random_state=42,stratify=y)
  X_train,X_val,y_train,y_val = train_test_split(X_tmp,y_tmp,test_size=.125,random_state=42,stratify=y_tmp)
  print(f"  Train: {len(X_train):,} | Val: {len(X_val):,} | Test: {len(X_test):,}")

  spw = (y==0).sum()/(y==1).sum()

  # ── XGBoost ──────────────────────────────────────────────
  print("\n🚀 Training XGBoost...")
  xgb_m = xgb.XGBClassifier(
    n_estimators=400,max_depth=6,learning_rate=0.05,
    subsample=0.8,colsample_bytree=0.8,min_child_weight=3,
    scale_pos_weight=spw,eval_metric="logloss",
    early_stopping_rounds=30,random_state=42,verbosity=0,
  )
  xgb_m.fit(X_train,y_train,eval_set=[(X_val,y_val)],verbose=False)
  xgb_metrics = evaluate("XGBoost", xgb_m, X_test, y_test)

  # ── LightGBM ─────────────────────────────────────────────
  print("\n🚀 Training LightGBM...")
  lgb_m = lgb.LGBMClassifier(
    n_estimators=400,max_depth=6,learning_rate=0.05,
    subsample=0.8,colsample_bytree=0.8,min_child_samples=20,
    scale_pos_weight=spw,random_state=42,verbose=-1,
  )
  lgb_m.fit(X_train,y_train,eval_set=[(X_val,y_val)],
    callbacks=[lgb.early_stopping(30,verbose=False),lgb.log_evaluation(-1)])
  lgb_metrics = evaluate("LightGBM", lgb_m, X_test, y_test)

  # ── Auto fine-tune if needed ─────────────────────────────
  baseline = (xgb_metrics["f1"]+lgb_metrics["f1"])/2
  fine_tuned = False
  if baseline < 0.92:
    print(f"\n🔧 F1={baseline:.4f} < 0.92 → Fine-tuning...")
    fine_tuned = True
    xgb_m = xgb.XGBClassifier(n_estimators=800,max_depth=8,learning_rate=0.03,subsample=0.85,colsample_bytree=0.75,min_child_weight=2,gamma=0.1,reg_alpha=0.1,reg_lambda=1.5,scale_pos_weight=spw,eval_metric="logloss",early_stopping_rounds=50,random_state=42,verbosity=0)
    xgb_m.fit(X_train,y_train,eval_set=[(X_val,y_val)],verbose=False)
    lgb_m = lgb.LGBMClassifier(n_estimators=800,max_depth=8,learning_rate=0.03,subsample=0.85,colsample_bytree=0.75,min_child_samples=15,reg_alpha=0.1,reg_lambda=1.5,scale_pos_weight=spw,random_state=42,verbose=-1)
    lgb_m.fit(X_train,y_train,eval_set=[(X_val,y_val)],callbacks=[lgb.early_stopping(50,verbose=False),lgb.log_evaluation(-1)])
    xgb_metrics = evaluate("XGBoost (FT)", xgb_m, X_test, y_test)
    lgb_metrics = evaluate("LightGBM (FT)", lgb_m, X_test, y_test)

  # ── Ensemble (retrain on train+val, no early_stopping) ───
  print("\n🤝 Building Ensemble...")
  X_full = np.vstack([X_train,X_val]); y_full = np.concatenate([y_train,y_val])
  bi = getattr(xgb_m,"best_iteration",None) or 300
  li = getattr(lgb_m,"best_iteration_",None) or 300
  xgb_p = xgb.XGBClassifier(n_estimators=int(bi),max_depth=xgb_m.max_depth,learning_rate=xgb_m.learning_rate,subsample=xgb_m.subsample,colsample_bytree=xgb_m.colsample_bytree,scale_pos_weight=spw,random_state=42,verbosity=0)
  lgb_p = lgb.LGBMClassifier(n_estimators=int(li),max_depth=lgb_m.max_depth,learning_rate=lgb_m.learning_rate,subsample=lgb_m.subsample,colsample_bytree=lgb_m.colsample_bytree,scale_pos_weight=spw,random_state=42,verbose=-1)
  xgb_p.fit(X_full,y_full); lgb_p.fit(X_full,y_full)

  # Soft voting manually (avoid sklearn VotingClassifier early_stop conflict)
  prob_xgb = xgb_p.predict_proba(X_test)[:,1]
  prob_lgb = lgb_p.predict_proba(X_test)[:,1]
  prob_ens = (prob_xgb + prob_lgb) / 2
  y_ens = (prob_ens >= 0.5).astype(int)
  ens_metrics = {
    "accuracy":round(accuracy_score(y_test,y_ens),4),
    "precision":round(precision_score(y_test,y_ens,zero_division=0),4),
    "recall":round(recall_score(y_test,y_ens,zero_division=0),4),
    "f1":round(f1_score(y_test,y_ens,zero_division=0),4),
    "roc_auc":round(roc_auc_score(y_test,prob_ens),4),
  }
  print(f"\n  Ensemble Accuracy: {ens_metrics['accuracy']*100:.2f}% | F1: {ens_metrics['f1']:.4f}")

  # ── Cross-validation ─────────────────────────────────────
  print("\n📈 5-Fold CV...")
  cv = cross_val_score(xgb_p, X, y, cv=StratifiedKFold(5,shuffle=True,random_state=42), scoring="f1")
  print(f"  CV F1: {cv.mean():.4f} ± {cv.std():.4f}")

  # ── Feature importance ───────────────────────────────────
  fi = pd.DataFrame({"feature":features,"importance":xgb_m.feature_importances_}).sort_values("importance",ascending=False)
  print(f"\n🔍 Top Features:\n{fi.head(8).to_string(index=False)}")

  # ── Save ─────────────────────────────────────────────────
  os.makedirs("models",exist_ok=True)
  joblib.dump(xgb_p,"models/xgb_model.pkl")
  joblib.dump(lgb_p,"models/lgb_model.pkl")
  joblib.dump(encoders,"models/encoders.pkl")
  joblib.dump(features,"models/features.pkl")
  results = {
    "xgboost":xgb_metrics,"lightgbm":lgb_metrics,"ensemble":ens_metrics,
    "cv_f1_mean":round(float(cv.mean()),4),"cv_f1_std":round(float(cv.std()),4),
    "split":{"train":len(X_train),"val":len(X_val),"test":len(X_test)},
    "n_features":len(features),"fine_tuned":fine_tuned,
    "feature_importance":fi.head(10).to_dict("records"),
  }
  with open("models/metrics.json","w") as f: json.dump(results,f,indent=2)
  print(f"\n✅ Saved to models/  |  Final F1: {ens_metrics['f1']:.4f}")
  return results

if __name__ == "__main__":
  train()
