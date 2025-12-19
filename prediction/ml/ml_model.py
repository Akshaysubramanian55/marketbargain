def predict_prices(prices, periods=6):
    """
    prices: list of dicts with 'amount' and 'date' (or 'createdAt')
    periods: months to predict ahead
    """
    data = []
    for p in prices:
        amount = p.get("amount")
        date = p.get("date") or p.get("createdAt")
        if amount is not None and date is not None:
            try:
                data.append({"ds": pd.to_datetime(date), "y": float(amount)})
            except Exception:
                continue

    if len(data) < 2:
        # Not enough data to predict
        return []

    df = pd.DataFrame(data)
    model = Prophet(daily_seasonality=False)
    model.fit(df)

    future = model.make_future_dataframe(periods=periods, freq="M")
    forecast = model.predict(future)

    future_data = forecast[["ds", "yhat"]].tail(periods)
    predictions = [
        {"date": str(row["ds"].date()), "predicted_price": round(row["yhat"], 2)}
        for _, row in future_data.iterrows()
    ]
    return predictions
