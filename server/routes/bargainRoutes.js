const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const bargainController = require("../controllers/bargainController");

router.post("/propose", protect, bargainController.proposeBargain);  // Buyer propose
router.post("/respond/:id", protect, bargainController.respondBargain); // Seller respond
router.get("/product/:productId", protect, bargainController.getProductBargains); // List bargains for product
router.get("/buyer", protect, bargainController.getBuyerBargains); // Buyer’s bargains
router.get("/seller", protect, bargainController.getSellerBargains); // Seller’s bargains

module.exports = router;
