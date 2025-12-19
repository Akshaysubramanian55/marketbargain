import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { proposeBargain } from "../featutes/bargain/bargainSlice";
import "../App.css";

export default function BargainButton({ productId }) {
  const [price, setPrice] = useState("");
  const dispatch = useDispatch();

  const submit = () => {
    if (!price) return alert("Enter offer price");
    dispatch(proposeBargain({ productId, offerPrice: Number(price) }));
    setPrice("");
  };

  return (
    <div className="bargain-container">
      <input
        type="number"
        placeholder="Your offer"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        className="bargain-input"
      />
      <button onClick={submit} className="bargain-btn">
        Propose Bargain
      </button>
    </div>
  );
}
