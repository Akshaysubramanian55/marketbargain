import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSellerBargains, respondBargain } from "../featutes/bargain/bargainSlice";

export default function SellerBargains() {
  const dispatch = useDispatch();
  const { list } = useSelector(s => s.bargain);

  useEffect(() => { dispatch(fetchSellerBargains()); }, [dispatch]);

  const handleRespond = (id, status, counterOffer) => {
    dispatch(respondBargain({ id, status, counterOffer }));
  };

  return (
    <div>
      <h3>Bargains</h3>
      {list.map(b => (
        <div key={b._id} style={{ border: "1px solid #ccc", padding: 10, margin: 5 }}>
          <p>Product: {b.product.name}</p>
          <p>Buyer: {b.buyer.name}</p>
          <p>Offer: ₹{b.offerPrice}</p>
          <p>Status: {b.status}</p>
          {b.status === "pending" && (
            <>
              <button onClick={() => handleRespond(b._id, "accepted")}>Accept</button>
              <button onClick={() => handleRespond(b._id, "rejected")}>Reject</button>
              <button onClick={() => {
                const counter = prompt("Enter counter offer:");
                if (counter) handleRespond(b._id, "countered", Number(counter));
              }}>Counter</button>
            </>
          )}
          {b.status === "countered" && <p>Counter Offer: ₹{b.counterOffer}</p>}
        </div>
      ))}
    </div>
  );
}
