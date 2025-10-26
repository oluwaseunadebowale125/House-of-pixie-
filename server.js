// server.js
import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ✅ Booking route — sends mail to stylist and client
app.post("/book", async (req, res) => {
  try {
    const { name, email, service, date, message } = req.body;

    // Email to stylist
    const stylistMail = {
      from: process.env.EMAIL_USER,
      to: process.env.RECEIVER_EMAIL,
      subject: `💇‍♀️ New Booking from ${name}`,
      text: `
✨ NEW BOOKING ✨
-------------------------
Name: ${name}
Email: ${email}
Service: ${service}
Date: ${date}
Message: ${message || "No message provided"}
-------------------------
Sent from House of Pixie Website 💅🏽
      `,
    };

    // Confirmation to client
    const clientMail = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: `💖 Appointment Confirmation — House of Pixie`,
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2 style="color:#e91e63;">Hi ${name},</h2>
          <p>Thanks for booking with <strong>House of Pixie</strong>! 💅🏽</p>
          <p>Here are your details:</p>
          <ul>
            <li><strong>Service:</strong> ${service}</li>
            <li><strong>Date:</strong> ${date}</li>
          </ul>
          <p>We can’t wait to glam you up ✨</p>
        </div>
      `,
    };

    await transporter.sendMail(stylistMail);
    await transporter.sendMail(clientMail);

    console.log(`📨 Booking email sent for ${name}`);
    res.status(200).send("✅ Booking sent successfully!");
  } catch (error) {
    console.error("❌ Error sending booking:", error);
    res.status(500).send("❌ Error sending booking.");
  }
});

// 📩 Contact form route — send to stylist
app.post("/contact", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Message to you (stylist)
    const contactMail = {
      from: process.env.EMAIL_USER,
      to: process.env.RECEIVER_EMAIL,
      subject: `💌 New Contact Message from ${name}`,
      text: `
📩 NEW CONTACT MESSAGE
-------------------------
Name: ${name}
Email: ${email}
Message: ${message}
-------------------------
Sent from House of Pixie Website 💖
      `,
    };

    // Auto-reply to sender
    const replyMail = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "💖 Thank You for Contacting House of Pixie",
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color:#e91e63;">Hi ${name},</h2>
          <p>Thank you for reaching out to <strong>House of Pixie</strong>! ✨</p>
          <p>We’ve received your message and will get back to you shortly.</p>
          <p style="margin-top:20px;">With love,<br><strong>House of Pixie Team 💖</strong></p>
        </div>
      `,
    };

    await transporter.sendMail(contactMail);
    await transporter.sendMail(replyMail);

    console.log(`📨 Contact message sent from ${name}`);
    res.status(200).send("✅ Message sent successfully!");
  } catch (error) {
    console.error("❌ Error sending contact message:", error);
    res.status(500).send("❌ Error sending message.");
  }
});

// ✅ Home route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
