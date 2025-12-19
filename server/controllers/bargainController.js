const Bargain = require("../models/Bargain");
const Product = require("../models/Product");
const User = require("../models/User");
const nodemailer = require("nodemailer");
const priceHistory = require("../models/pricehistory")
const PDFDocument = require("pdfkit");


exports.proposeBargain = async (req, res) => {
  try {
    const { productId, offerPrice } = req.body;
    console.log(req.body)
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const bargain = await Bargain.create({
      product: product._id,
      buyer: req.user._id,
      seller: product.seller,
      originalPrice: product.price,
      offerPrice,
    });

    res.json(bargain);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.respondBargain = async (req, res) => {
  try {
    const { status, counterOffer } = req.body;
    const bargain = await Bargain.findById(req.params.id);

    if (!bargain) return res.status(404).json({ message: "Bargain not found" });
    if (bargain.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    bargain.status = status;
    if (status === "countered") bargain.counterOffer = counterOffer;
    await bargain.save();

    const buyer = await User.findById(bargain.buyer);
    const seller = await User.findById(bargain.seller);
    const product = await Product.findById(bargain.product);

    if (!buyer || !buyer.email)
      return res.status(400).json({ message: "Buyer email not found" });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    let subject = "";
    let htmlContent = "";
    let attachments = [];

    if (status === "accepted") {
      const finalPrice =
        bargain.counterOffer && bargain.counterOffer > 0
          ? bargain.counterOffer
          : bargain.offerPrice;

      subject = `Your Bargain Has Been Accepted! 🎉`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Good news, ${buyer.name}!</h2>
          <p>Your bargain offer for the product <strong>${product.name}</strong> has been <b>accepted</b> by the seller.</p>
          <p><b>Original Price:</b> ₹${bargain.originalPrice}</p>
          <p><b>Your Final Agreed Price:</b> ₹${finalPrice}</p>
          <hr/>
          <h3>Seller Contact Details:</h3>
          <p><b>Name:</b> ${seller.name}</p>
          <p><b>Email:</b> ${seller.email}</p>
          <hr/>
          <p>A copy of your bargain receipt is attached to this email.</p>
          <p>You can now proceed to complete your purchase by contacting the seller directly.</p>
          <br/>
          <p>Thanks for using <b>Bargain Market</b>!</p>
        </div>
      `;

      const pdfBuffer = await new Promise((resolve) => {
        const doc = new PDFDocument({ margin: 40 });
        const buffers = [];

        doc.on("data", buffers.push.bind(buffers));
        doc.on("end", () => resolve(Buffer.concat(buffers)));

        doc.fontSize(18).text(" Bargain Market - Receipt", { align: "center" });
        doc.moveDown();
        doc.fontSize(12).text(`Date: ${new Date().toLocaleString()}`);
        doc.text(`Bargain ID: ${bargain._id}`);
        doc.moveDown();
        doc.text(`Buyer: ${buyer.name}`);
        doc.text(`Buyer Email: ${buyer.email}`);
        doc.moveDown();
        doc.text(`Seller: ${seller.name}`);
        doc.text(`Seller Email: ${seller.email}`);
        doc.moveDown();
        doc.text(`Product: ${product.name}`);
        doc.text(`Original Price: Rs.${bargain.originalPrice}`);
        doc.text(`Final Agreed Price: Rs/${finalPrice}`);
        doc.moveDown();
        doc.text("Thank you for using Bargain Market!", { align: "center" });

        doc.end();
      });

      attachments.push({
        filename: `Bargain_Receipt_${bargain._id}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      });

      const newPriceEntry = {
        product: product._id,
        name: product.name,
        prices: [{ amount: finalPrice, date: new Date() }],
      };

      let pricehistory = await priceHistory.findOne({ product: product._id });
      if (pricehistory) {
        pricehistory.prices.push({ amount: finalPrice, date: new Date() });
        await pricehistory.save();
      } else {
        await priceHistory.create(newPriceEntry);
      }
    }

    else if (status === "rejected") {
      subject = `Your Bargain Was Rejected ❌`;
      htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2>Hello, ${buyer.name}</h2>
          <p>Unfortunately, your bargain offer for the product <strong>${product.name}</strong> has been <b>rejected</b> by the seller.</p>
          <p><b>Original Price:</b> ₹${bargain.originalPrice}</p>
          <p><b>Your Offer Price:</b> ₹${bargain.offerPrice}</p>
          <hr/>
          <h3>Seller Contact Details:</h3>
          <p><b>Name:</b> ${seller.name}</p>
          <p><b>Email:</b> ${seller.email}</p>
          <hr/>
          <p>You can contact the seller for further clarification or explore similar products.</p>
          <br/>
          <p>Thanks for using <b>Bargain Market</b>!</p>
        </div>
      `;
    }


    if (status === "accepted" || status === "rejected") {
      const mailOptions = {
        from: `"Bargain Market" <${process.env.EMAIL_USER}>`,
        to: buyer.email,
        subject,
        html: htmlContent,
        attachments,
      };

      await transporter.sendMail(mailOptions);
      console.log(`${status.toUpperCase()} email sent to buyer: ${buyer.email}`);
    }

    res.json(bargain);
  } catch (err) {
    console.error("Error in respondBargain:", err);
    res.status(500).json({ message: err.message });
  }
};


exports.getProductBargains = async (req, res) => {
  const bargains = await Bargain.find({ product: req.params.productId })
    .populate("buyer", "name email")
    .populate("seller", "name email");
  res.json(bargains);
};

exports.getBuyerBargains = async (req, res) => {
  const bargains = await Bargain.find({ buyer: req.user._id })
    .populate("product", "name price")
    .populate("seller", "name");
  res.json(bargains);
};

exports.getSellerBargains = async (req, res) => {
  const bargains = await Bargain.find({ seller: req.user._id })
    .populate("product", "name price")
    .populate("buyer", "name email");
  res.json(bargains);
};
