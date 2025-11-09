const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Connect to MySQL
const db = mysql.createConnection({
  host: "localhost",
  user: "root",      // change if your MySQL username is different
  password: "behatiprinsloo",      // add your MySQL password if you have one
  database: "shoestore"
});

db.connect(err => {
  if (err) {
    console.error("❌ Database connection failed:", err);
  } else {
    console.log("✅ MySQL connected!");
  }
});

// ✅ Route for testing
app.get("/", (req, res) => {
  res.send("Backend is working fine!");
});

// ✅ Fetch all products
app.get("/products", (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Error fetching products");
    }
    res.json(results);
  });
});

// ✅ Start server
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});
// Save order
app.post("/orders", (req, res) => {
  const { cart, total } = req.body;

  if (!cart || cart.length === 0) {
    return res.status(400).json({ message: "Cart is empty" });
  }

  const sql = "INSERT INTO orders (items, total) VALUES (?, ?)";
  db.query(sql, [JSON.stringify(cart), total], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Failed to save order" });
    }
    res.json({ message: "Order placed successfully!" });
  });
});
