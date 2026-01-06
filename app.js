// app.js
require("dotenv").config()
const express = require("express");
const session = require("express-session");
const path = require("path");
const connectDB = require("./config/db");

const app = express();

// ----- Config -----
const PORT = process.env.PORT || 3000;

// But ideally set: SESSION_SECRET and MONGO_URI in .env
const SESSION_SECRET = process.env.SESSION_SECRET || "elearningsecret";

// ----- Connect DB -----
connectDB()
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

// ----- Middleware -----
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      // secure: true, // enable only when using HTTPS
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// ----- View engine -----
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ----- Static files -----
app.use(express.static(path.join(__dirname, "public")));

// ----- Routes -----
app.use("/auth", require("./routes/auth"));
app.use("/students", require("./routes/students"));
app.use("/analytics", require("./routes/analytics"));

// Home
app.get("/", (req, res) => {
  // If views/index.ejs doesn't exist, this will hang/throw.
  // So we catch errors and show a useful message.
  try {
    return res.render("index", { user: req.session.user || null });
  } catch (e) {
    console.error("Render error:", e);
    return res
      .status(500)
      .send("Home page view missing or error rendering index.ejs");
  }
});

// Health check (useful to confirm server responds)
app.get("/health", (req, res) => {
  res.json({ ok: true, port: PORT });
});

// 404
app.use((req, res) => {
  res.status(404).send("Page Not Found");
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).send("Internal Server Error");
});

// ----- Start server (ONLY ONCE) -----
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

const studentRoutes = require("./routes/students");
app.use("/students", studentRoutes);




