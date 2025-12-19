const mongoose = require("mongoose");

const priceSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, required: true }
});

const pricehistorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    name: { type: String, required: true },
    prices: { type: [priceSchema], default: [] }
  },
  { 
    timestamps: true,
    collection: 'pricehistory' // ✅ Explicitly set the collection name
  }
);

module.exports = mongoose.model("Pricehistory", pricehistorySchema);
