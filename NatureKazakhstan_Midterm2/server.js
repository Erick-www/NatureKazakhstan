require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const pool = new Pool({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD
});
app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function validText(value) { return typeof value === "string" && value.trim().length > 0; }
// Temporary protection for public deployment
app.use("/api/requests", (req, res, next) => {
  if (req.method === "GET") {
    return res.sendStatus(404);
  }
  next();
});

app.use("/api/items", (req, res, next) => {
  if (req.method === "POST" || req.method === "DELETE") {
    return res.sendStatus(404);
  }
  next();
});

// GET /api/items — все карточки из PostgreSQL
app.get("/api/items", async (req, res) => {
  try { const result = await pool.query("SELECT * FROM items ORDER BY id"); res.json(result.rows); }
  catch (error) { console.error(error); res.status(500).json({ error: "Не удалось загрузить места" }); }
});

// POST /api/items — добавление карточки из admin page
app.post("/api/items", async (req, res) => {
  const { name, category, image, location, summary } = req.body;
  const allowed = ["mountain", "lake", "canyon", "park", "waterfall"];
  if (!validText(name)) return res.status(400).json({ error: "Name is required" });
  if (!allowed.includes(category)) return res.status(400).json({ error: "Choose a valid category" });
  if (!validText(image) || !validText(location) || !validText(summary)) return res.status(400).json({ error: "Image, location and summary are required" });
  try {
    const result = await pool.query(
      "INSERT INTO items (name, category, pages, image, location, summary, details, see, best, tips, eco, facts) VALUES ($1,$2,ARRAY['home'],$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb) RETURNING *",
      [name.trim(), category, image.trim(), location.trim(), summary.trim(), req.body.details || "", req.body.see || "", req.body.best || "", req.body.tips || "", req.body.eco || "", JSON.stringify(Array.isArray(req.body.facts) ? req.body.facts : [])]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) { console.error(error); res.status(500).json({ error: "Не удалось добавить место" }); }
});

// DELETE /api/items/:id — удаление карточки
app.delete("/api/items/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid item id" });
  try { const result = await pool.query("DELETE FROM items WHERE id = $1 RETURNING id", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Item not found" });
    res.status(204).end();
  } catch (error) { console.error(error); res.status(500).json({ error: "Не удалось удалить место" }); }
});

// POST /api/requests — серверная проверка и сохранение заявки
app.post("/api/requests", async (req, res) => {
  const { name, email, phone, destination, date, guests, comment } = req.body;
  if (!validText(name)) return res.status(400).json({ error: "Name is required" });
  if (!validText(email) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return res.status(400).json({ error: "Valid email is required" });
  if (!Number.isInteger(Number(destination)) || Number(destination) < 1) return res.status(400).json({ error: "Destination is required" });
  if (!validText(date) || Number.isNaN(Date.parse(date))) return res.status(400).json({ error: "Valid trip date is required" });
  if (!Number.isInteger(Number(guests)) || Number(guests) < 1 || Number(guests) > 10) return res.status(400).json({ error: "Guests must be between 1 and 10" });
  try {
    const result = await pool.query(
      "INSERT INTO requests (name,email,phone,destination,trip_date,guests,comment) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id,name,email,phone,destination,trip_date,guests,comment,created_at",
      [name.trim(), email.trim(), phone || null, Number(destination), date, Number(guests), comment || ""]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    if (error.code === "23503") return res.status(400).json({ error: "Selected destination does not exist" });
    res.status(500).json({ error: "Не удалось сохранить заявку" });
  }
});

// GET /api/requests — заявки для admin page
app.get("/api/requests", async (req, res) => {
  try {
    const result = await pool.query("SELECT r.id,r.name,r.email,r.phone,i.name AS destination,r.trip_date,r.guests,r.comment,r.created_at FROM requests r JOIN items i ON i.id = r.destination ORDER BY r.created_at DESC");
    res.json(result.rows);
  } catch (error) { console.error(error); res.status(500).json({ error: "Не удалось загрузить заявки" }); }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`NatureKazakhstan: http://localhost:${PORT}`);
});
