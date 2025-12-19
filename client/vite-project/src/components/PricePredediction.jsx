import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

export default function AllProductPredictions() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchPredictions = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:5001/predict_all");
        console.log("API response:", response);

        // Map API response to chart-friendly format
        const mapped = response.data.map(prod => {
          // Transform predictions into {date, price}
          const predictions = prod.predictions.map(p => ({
            date: p.date,
            price: p.predicted_price
          }));

          // Optional: if backend sends historical prices
          const history = (prod.history || []).map(h => ({
            date: h.ds,
            price: h.y
          }));

          return {
            ...prod,
            chartData: [...history, ...predictions] // Merge history + predictions
          };
        });

        setProducts(mapped);
      } catch (error) {
        console.error("Error fetching predictions:", error);
      }
    };

    fetchPredictions();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ textAlign: "center", marginBottom: "30px" }}>
        📈 Price Predictions for All Products
      </h2>

      {products.length === 0 && <p>Loading predictions...</p>}

      {products.map((prod, index) => (
        <div key={index} style={{ marginBottom: "50px" }}>
          <h3 style={{ marginBottom: "15px" }}>{prod.name}</h3>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={prod.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="price"
                  stroke="#8884d8"
                  name="Price"
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ))}
    </div>
  );
}
