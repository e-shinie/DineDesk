
const express = require("express");
const cors = require("cors");
const path = require("path");
const { Pool } = require("pg");
const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({
  path: path.join(__dirname, "../../.env")
});

const app = express();

app.use(express.json());
app.use(cors());


console.log("DATABASE_URL loaded:", !!process.env.DATABASE_URL);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const requireRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          message: "Please login first"
        });
      }

      const token = authHeader.split(" ")[1];

      const { data: { user }, error } =
        await supabase.auth.getUser(token);

      if (error || !user) {
        return res.status(401).json({
          message: "Invalid login session"
        });
      }

      const result = await pool.query(
        "SELECT role FROM profiles WHERE id = $1",
        [user.id]
      );

      if (
        result.rows.length === 0 ||
        !allowedRoles.includes(result.rows[0].role)
      ) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      req.user = user;
      req.userRole = result.rows[0].role;

      next();
    } catch (error) {
      console.error("Authentication error:", error.message);
      res.status(500).json({
        message: "Authentication failed"
      });
    }
  };
};
app.get("/", (req, res) => {
  res.send("DineDesk Backend Connected!");
});

app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "Supabase Database Connected!",
      time: result.rows[0].now
    });
  } catch (error) {
    console.error("Database connection error:", error.message);
    res.status(500).json({
      message: "Database connection failed"
    });
  }
});
app.post("/api/reservations", async (req, res) => {
  const { customer_name, customer_email, reservation_date, reservation_time, guests } = req.body;

  if (!customer_name || !reservation_date || !reservation_time || !guests) {
    return res.status(400).json({ message: "Please fill all reservation details" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO reservations
       (customer_name, customer_email, reservation_date, reservation_time, guests)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [customer_name, customer_email || null, reservation_date, reservation_time, guests]
    );

    res.status(201).json({
      message: "Reservation created successfully!",
      reservation: result.rows[0]
    });
  } catch (error) {
    console.error("Reservation error:", error.message);
    res.status(500).json({ message: "Unable to create reservation" });
  }
});

app.post("/api/orders", async (req, res) => {
  const { customer_name, customer_email, items } = req.body;

  if (!customer_name || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Invalid order details" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const result = await client.query(
        "SELECT id, price FROM menu_items WHERE id = $1 AND available = true",
        [item.menu_item_id]
      );

      if (result.rows.length === 0 || !Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new Error("Invalid menu item or quantity");
      }

      const price = Number(result.rows[0].price);
      total += price * item.quantity;

      orderItems.push({
        id: result.rows[0].id,
        price,
        quantity: item.quantity
      });
    }

    const order = await client.query(
      `INSERT INTO orders (customer_name, customer_email, total_amount)
       VALUES ($1, $2, $3) RETURNING *`,
      [customer_name, customer_email || null, total]
    );

    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.rows[0].id, item.id, item.quantity, item.price]
      );
    }
    await client.query(
  `INSERT INTO payments (order_id, amount, payment_method, payment_status)
   VALUES ($1, $2, $3, $4)`,
  [order.rows[0].id, total, "Cash", "Pending"]
);
    await client.query("COMMIT");

    res.status(201).json({
      message: "Order placed successfully!",
      order: order.rows[0]
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Order error:", error.message);
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
});


app.get(
  "/api/kitchen/orders",
  requireRole("kitchen", "admin"),
  async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          o.id AS order_id,
          o.customer_name,
          o.total_amount,
          o.status,
          o.created_at,
          oi.menu_item_id,
          m.name AS food_name,
          oi.quantity,
          oi.price
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN menu_items m ON oi.menu_item_id = m.id
        ORDER BY o.created_at DESC
      `);

      res.json(result.rows);
    } catch (error) {
      console.error("Kitchen orders error:", error.message);
      res.status(500).json({ message: "Unable to fetch kitchen orders" });
    }
  }
);

app.patch(
  "/api/orders/:id/status",
  requireRole("kitchen", "admin"),
  async (req, res) => {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "Preparing", "Ready"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    try {
      const result = await pool.query(
        "UPDATE orders SET status = $1 WHERE id = $2 RETURNING *",
        [status, req.params.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json({
        message: "Order status updated!",
        order: result.rows[0]
      });
    } catch (error) {
      console.error("Status update error:", error.message);
      res.status(500).json({ message: "Unable to update status" });
    }
  }
);

app.get(
  "/api/reservations",
  requireRole("admin"),
  async (req, res) => {
    try {
      const result = await pool.query(
        "SELECT * FROM reservations ORDER BY reservation_date DESC"
      );

      res.json(result.rows);
    } catch (error) {
      console.error("Fetch reservations error:", error.message);
      res.status(500).json({ message: "Unable to fetch reservations" });
    }
  }
);
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`DineDesk server running on port ${PORT}`);
});