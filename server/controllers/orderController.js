const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const User=require('../models/User')

exports.getCart = async (req,res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    res.json(cart || { items: [] });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.addToCart = async (req,res) => {
  try {
    const { productId, quantity } = req.body;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

    const itemIndex = cart.items.findIndex(i => i.product.toString() === productId);
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity || 1;
    } else {
      cart.items.push({ product: productId, quantity: quantity || 1 });
    }
    cart.updatedAt = Date.now();
    await cart.save();
    await cart.populate('items.product');
    res.json(cart);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.removeFromCart = async (req,res) => {
  try {
    const { productId } = req.params;
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ items: [] });
    cart.items = cart.items.filter(i => i.product.toString() !== productId);
    await cart.save();
    await cart.populate('items.product');
    res.json(cart);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Cart empty" });

    const items = cart.items.map((i) => ({
      product: i.product._id,
      name: i.product.name,
      quantity: i.quantity,
      priceAtPurchase: i.product.price,
    }));

    const total = items.reduce((s, i) => s + i.quantity * i.priceAtPurchase, 0);

    const order = await Order.create({
      buyer: req.user._id,
      items,
      totalAmount: total,
    });

    const buyer = await User.findById(req.user._id);
    if (!buyer || !buyer.email)
      return res.status(400).json({ message: "Buyer email not found" });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const pdfBuffer = await new Promise((resolve) => {
      const doc = new PDFDocument({ margin: 40 });
      const buffers = [];

      doc.on("data", buffers.push.bind(buffers));
      doc.on("end", () => resolve(Buffer.concat(buffers)));

      doc.fontSize(20).text(" Order Receipt - Bargain Market", { align: "center" });
      doc.moveDown();
      doc.fontSize(12).text(`Order ID: ${order._id}`);
      doc.text(`Date: ${new Date().toLocaleString()}`);
      doc.moveDown();
      doc.text(`Buyer Name: ${buyer.name}`);
      doc.text(`Buyer Email: ${buyer.email}`);
      doc.moveDown();

      doc.fontSize(14).text("Ordered Items:", { underline: true });
      doc.moveDown(0.5);

      items.forEach((item, index) => {
        doc.fontSize(12).text(`${index + 1}. ${item.name}`);
        doc.text(`   Quantity: ${item.quantity}`);
        doc.text(`   Price: ₹${item.priceAtPurchase}`);
        doc.text(`   Subtotal: ₹${item.quantity * item.priceAtPurchase}`);
        doc.moveDown(0.5);
      });

      doc.moveDown();
      doc.fontSize(14).text(`Total Amount: ₹${total}`, { align: "right" });
      doc.moveDown();
      doc.fontSize(12).text("Thank you for shopping with Bargain Market!", {
        align: "center",
      });

      doc.end();
    });

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2>Order Confirmation - Bargain Market</h2>
        <p>Hi ${buyer.name},</p>
        <p>Your order has been placed successfully. 🎉</p>
        <p>Order ID: <strong>${order._id}</strong></p>
        <p>We’ve attached your order receipt below.</p>
        <hr/>
        <h3>Order Summary:</h3>
        <ul>
          ${items
            .map(
              (item) =>
                `<li>${item.name} (x${item.quantity}) — ₹${
                  item.quantity * item.priceAtPurchase
                }</li>`
            )
            .join("")}
        </ul>
        <p><strong>Total:</strong> ₹${total}</p>
        <hr/>
        <p>Thank you for choosing <b>Bargain Market</b>!</p>
      </div>
    `;

    await transporter.sendMail({
      from: `"Bargain Market" <${process.env.EMAIL_USER}>`,
      to: buyer.email,
      subject: "Your Order Has Been Placed Successfully! 🧾",
      html: htmlContent,
      attachments: [
        {
          filename: `Order_Receipt_${order._id}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ],
    });

    console.log(`Order confirmation sent to ${buyer.email}`);

    for (const it of cart.items) {
      const prod = await Product.findById(it.product._id);
      prod.quantity = Math.max(0, prod.quantity - it.quantity);
      await prod.save();
    }

    cart.items = [];
    await cart.save();

    res.json({ message: "Order placed and email sent successfully", order });
  } catch (err) {
    console.error("Error during checkout:", err);
    res.status(500).json({ message: err.message });
  }
};
