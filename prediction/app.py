from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import pandas as pd
from prophet import Prophet

app = Flask(__name__)
CORS(app)

client = MongoClient("mongodb://localhost:27017/")
db = client["marketplaceandbargain"]
collection = db["pricehistory"]


def predict_prices(prices, periods=6):
    """
    prices: list of dicts, each containing 'amount' and 'date' (or 'createdAt')
    periods: number of months to predict ahead
    """
    data = []
    for p in prices:
        amount = p.get("amount")
        date = p.get("date") or p.get("createdAt")  # fallback to createdAt
        if amount is not None and date is not None:
            try:
                data.append({"ds": pd.to_datetime(date), "y": float(amount)})
            except Exception:
                continue

    if len(data) < 2:
        raise ValueError("Not enough valid data points to make predictions.")

    df = pd.DataFrame(data)
    model = Prophet()
    model.fit(df)

    future = model.make_future_dataframe(periods=periods, freq="M")
    forecast = model.predict(future)

    future_data = forecast[["ds", "yhat"]].tail(periods)
    predictions = [
        {"date": str(row["ds"].date()), "predicted_price": round(row["yhat"], 2)}
        for _, row in future_data.iterrows()
    ]
    return predictions


@app.route("/predict_all", methods=["GET"])
def predict_all():
    results = []
    for product in collection.find():
        product_id = str(product.get("_id"))
        product_name = product.get("name", "Unknown")
        prices = product.get("prices", [])

        try:
            predictions = predict_prices(prices)
            results.append({
                "product_id": product_id,
                "name": product_name,
                "predictions": predictions
            })
        except Exception as e:
            results.append({
                "product_id": product_id,
                "name": product_name,
                "error": str(e)
            })

    return jsonify(results)



if __name__ == "__main__":
    app.run(port=5001, debug=True)
