#!/usr/bin/env python3

"""
predict.py — Usage_Website ML Prediction Script
Reads usage_log.csv and predicts CPU % and RAM % for the next 60 minutesusing Linear Regression.
Output: JSON written to stdout — consumed by Express /api/predict route.
"""

import sys
import json
import csv
import os

CSV_DEFAULT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'usage_log.csv')


#   linear regression (fallback) to catch if sklearn fail

def _ols(x_vals, y_vals):
    """Ordinary Least Squares: returns (slope, intercept)."""
    n = len(x_vals)
    if n < 2:
        return 0.0, (sum(y_vals) / n if n else 0.0)
    xm = sum(x_vals) / n
    ym = sum(y_vals) / n
    num   = sum((x - xm) * (y - ym) for x, y in zip(x_vals, y_vals))
    denom = sum((x - xm) ** 2     for x in x_vals)
    slope = num / denom if denom else 0.0
    return slope, ym - slope * xm


def _predict_ols(x_vals, y_vals, x_pred):
    slope, intercept = _ols(x_vals, y_vals)
    return [slope * x + intercept for x in x_pred]


#  Helpers 

def clamp(v, lo=0.0, hi=100.0):
    return max(lo, min(hi, float(v)))


def load_csv(csv_path):
    rows = []
    if not os.path.exists(csv_path):
        return rows
    with open(csv_path, newline='', encoding='utf-8') as f:
        for row in csv.DictReader(f):
            try:
                rows.append({
                    'timestamp':   float(row['timestamp']),
                    'cpu':         float(row['cpu']),
                    'ram_percent': float(row['ram_percent']),
                })
            except (ValueError, KeyError):
                continue
    return rows


#  Main 

def predict(csv_path):
    rows = load_csv(csv_path)

    #  Not enough data → flat baseline 
    if len(rows) < 3:
        baseline_cpu = round(rows[-1]['cpu'],         1) if rows else 30.0
        baseline_ram = round(rows[-1]['ram_percent'], 1) if rows else 55.0
        result = {
            'predictions': [
                {'minute': i, 'cpu': baseline_cpu, 'ram': baseline_ram}
                for i in range(1, 61)
            ],
            'history': [],
            'model':   'baseline',
        }
        print(json.dumps(result))
        return

    #  Feature: elapsed minutes since first row 
    t0    = rows[0]['timestamp']
    x     = [(r['timestamp'] - t0) / 60_000 for r in rows]   # ms → minutes
    cpu_y = [r['cpu']         for r in rows]
    ram_y = [r['ram_percent'] for r in rows]

    t_last  = x[-1]
    x_future = [t_last + i for i in range(1, 61)]


    model_used = 'builtin_ols'
    cpu_preds = _predict_ols(x, cpu_y, x_future)
    ram_preds = _predict_ols(x, ram_y, x_future)
    

               # REMOVED SKLEARN TO SAVE RAM USAGE 
    # #  Try scikit-learn, fall back to built-in OLS 
    # model_used = 'builtin_lr'
    # try:
    #     from sklearn.linear_model import LinearRegression
    #     import numpy as np

    #     X     = np.array(x).reshape(-1, 1)
    #     X_fut = np.array(x_future).reshape(-1, 1)

    #     cpu_preds = LinearRegression().fit(X, cpu_y).predict(X_fut).tolist()
    #     ram_preds = LinearRegression().fit(X, ram_y).predict(X_fut).tolist()
    #     model_used = 'sklearn_lr'

    # except ImportError:
    #     cpu_preds = _predict_ols(x, cpu_y, x_future)
    #     ram_preds = _predict_ols(x, ram_y, x_future)

    predictions = [
        {
            'minute': i + 1,
            'cpu':    round(clamp(cpu_preds[i]), 1),
            'ram':    round(clamp(ram_preds[i]), 1),
        }
        for i in range(60)
    ]

    # Last 30 historical points — sent to frontend for the chart context 
    tail = rows[-30:]
    history_out = [
        {
            'minute': -(len(tail) - i),
            'cpu':    round(r['cpu'],         1),
            'ram':    round(r['ram_percent'], 1),
        }
        for i, r in enumerate(tail)
    ]

    print(json.dumps({
        'predictions': predictions,
        'history':     history_out,
        'model':       model_used,
    }))


if __name__ == '__main__':
    csv_file = sys.argv[1] if len(sys.argv) > 1 else CSV_DEFAULT
    predict(csv_file)
