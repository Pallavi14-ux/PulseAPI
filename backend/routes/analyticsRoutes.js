import express from "express";

import protect from "../middleware/authMiddleware.js";

import analyticsRateLimiter from
  "../middleware/analyticsRateLimiter.js";

import {
  getDashboardStats,
  getResponseTimeAnalytics,
  getRecentChecks
} from "../controllers/analyticsController.js";

const router = express.Router();

router.use(protect);

router.use(analyticsRateLimiter);

router.get("/dashboard", getDashboardStats);

router.get(
  "/response-times",
  getResponseTimeAnalytics
);

router.get("/recent-checks", getRecentChecks);

export default router;