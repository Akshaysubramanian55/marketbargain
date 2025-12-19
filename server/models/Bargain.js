const mongoose = require("mongoose");

const bargainSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  originalPrice: { type: Number, required: true },
  offerPrice: { type: Number, required: true },
  status: { type: String, enum: ["pending", "accepted", "rejected", "countered"], default: "pending" },
  counterOffer: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model("Bargain", bargainSchema);
