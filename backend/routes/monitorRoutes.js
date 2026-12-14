import express from "express";

import {
  createMonitor,
  getMonitors,
  getMonitorById,
  updateMonitor,
  deleteMonitor,
  checkMonitor,
  getMonitorHistory,
  getMonitorStats
} from "../controllers/monitorController.js";

import protect from "../middleware/authMiddleware.js";

import checkRateLimiter from
  "../middleware/checkRateLimiter.js";
import analyticsRateLimiter from
  "../middleware/analyticsRateLimiter.js";
const router = express.Router();

router.use(protect);

// Create and retrieve monitors
router.post("/", createMonitor);

router.get("/", getMonitors);

// Manual health check
router.post(
  "/:id/check",
  checkRateLimiter,
  checkMonitor
);

// Monitoring history and statistics
router.get(
  "/:id/history",
  analyticsRateLimiter,
  getMonitorHistory
);

router.get(
  "/:id/stats",
  analyticsRateLimiter,
  getMonitorStats
);

// Individual monitor operations
router.get("/:id", getMonitorById);

router.put("/:id", updateMonitor);

router.delete("/:id", deleteMonitor);

export default router;