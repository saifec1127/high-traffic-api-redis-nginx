const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

const userRoutes = require("./routes/userRoutes");
const notFound = require("./middleware/notFound");

const app = express();

// Rate limiter
const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  //max: 1000, // test ke liye rakh sakte ho; load test me aur bada kar dena
  max:100000,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
    data: null,
  },
});

// Security + utility middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes par limiter
app.use("/api", apiLimiter);

// Health route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "High traffic API is running",
    data: null,
  });
});

// User routes
app.use("/api/users", userRoutes);

// Not found
app.use(notFound);

module.exports = app;