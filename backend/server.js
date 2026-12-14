import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import monitorRoutes from "./routes/monitorRoutes.js";
import {
  startMonitorScheduler
} from "./jobs/monitorScheduler.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PulseAPI Backend is running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);


app.use("/api/monitors", monitorRoutes);
app.use("/api/analytics", analyticsRoutes);
// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.message);

  if (res.headersSent) {
    return next(err);
  }

  const status = err.status === 400 ? 400 : 500;

  res.status(status).json({
    message: status === 400
      ? "Invalid request body"
      : "Internal server error"
  });
});
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing");
    process.exit(1);
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
    startMonitorScheduler();
  });
};

startServer();