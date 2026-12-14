import Monitor from "../models/Monitor.js";
import mongoose from "mongoose";
import validateUrl from "../utils/validateUrl.js";

import { executeMonitorCheck } from "../services/checkService.js";
import CheckLog from "../models/CheckLog.js";

// Validate API monitor input
// Validate API monitor input
const validateMonitor = (data) => {
  const { name, url, method, interval, isActive } = data;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100
  ) {
    return "Enter a valid monitor name";
  }

  if (
    typeof url !== "string" ||
    url.length > 2048
  ) {
    return "Enter a valid URL";
  }

  // Restrict URLs to supported public APIs
  if (!validateUrl(url)) {
    return "URL must belong to a supported public HTTPS API";
  }

  if (!["GET", "HEAD"].includes(method)) {
    return "Invalid HTTP method";
  }

  if (![1, 5, 10, 15, 30, 60].includes(interval)) {
    return "Invalid monitoring interval";
  }

  if (typeof isActive !== "boolean") {
    return "isActive must be a boolean";
  }

  return null;
};

// CREATE monitor
export const createMonitor = async (req, res) => {
  try {
    const {
      name,
      url,
      method = "GET",
      interval = 5,
      isActive = true
    } = req.body || {};

    const data = {
      name,
      url,
      method,
      interval,
      isActive
    };

    const error = validateMonitor(data);

    if (error) {
      return res.status(400).json({
        message: error
      });
    }

    const monitor = await Monitor.create({
      ...data,
      user: req.user._id
    });

    res.status(201).json({
      message: "Monitor created successfully",
      monitor
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to create monitor"
    });
  }
};

// GET all monitors
// GET all monitors with pagination
export const getMonitors = async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      page > 10000 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit"
      });
    }

    const skip = (page - 1) * limit;

    const filter = {
      user: req.user._id
    };

    const monitors = await Monitor.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Monitor.countDocuments(filter);

    res.status(200).json({
      count: monitors.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      monitors
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch monitors"
    });
  }
};

// GET single monitor
export const getMonitorById = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    res.status(200).json({ monitor });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch monitor"
    });
  }
};

// UPDATE monitor
export const updateMonitor = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    const fields = [
      "name",
      "url",
      "method",
      "interval",
      "isActive"
    ];

    const updates = {};

    for (const field of fields) {
      if (req.body?.[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedData = {
      name: monitor.name,
      url: monitor.url,
      method: monitor.method,
      interval: monitor.interval,
      isActive: monitor.isActive,
      ...updates
    };

    const error = validateMonitor(updatedData);

    if (error) {
      return res.status(400).json({
        message: error
      });
    }

    // Reset monitoring results if target changes
    if (
      updatedData.url !== monitor.url ||
      updatedData.method !== monitor.method
    ) {
      monitor.status = "PENDING";
      monitor.responseTime = null;
      monitor.lastChecked = null;
      monitor.statusCode = null;
      monitor.errorMessage = null;
    }

    Object.assign(monitor, updates);

    await monitor.save();

    res.status(200).json({
      message: "Monitor updated successfully",
      monitor
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to update monitor"
    });
  }
};

// DELETE monitor
export const deleteMonitor = async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    res.status(200).json({
      message: "Monitor deleted successfully"
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to delete monitor"
    });
  }
};

// Prevent simultaneous checks of the same monitor


// CHECK API health manually
// CHECK API health manually
export const checkMonitor = async (req, res) => {
  try {
    const monitorId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(monitorId)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOne({
      _id: monitorId,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    const result = await executeMonitorCheck(monitor);

    if (result.skipped) {
      return res.status(409).json({
        message: result.reason
      });
    }

    res.status(200).json({
      message: "Health check completed",
      monitor: result.monitor,
      checkLog: result.checkLog
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to check API health"
    });
  }
};

// GET individual monitor history
export const getMonitorHistory = async (req, res) => {
  try {
    const monitorId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(monitorId)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOne({
      _id: monitorId,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      page > 10000 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid page or limit"
      });
    }

    const filter = {
      monitor: monitor._id,
      user: req.user._id
    };

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      CheckLog.find(filter)
        .sort({ checkedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      CheckLog.countDocuments(filter)
    ]);

    res.status(200).json({
      monitor: {
        id: monitor._id,
        name: monitor.name,
        url: monitor.url
      },
      count: logs.length,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      logs
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch monitoring history"
    });
  }
};

// GET individual monitor statistics
export const getMonitorStats = async (req, res) => {
  try {
    const monitorId = req.params.id;

    if (!mongoose.isObjectIdOrHexString(monitorId)) {
      return res.status(400).json({
        message: "Invalid monitor ID"
      });
    }

    const monitor = await Monitor.findOne({
      _id: monitorId,
      user: req.user._id
    });

    if (!monitor) {
      return res.status(404).json({
        message: "Monitor not found"
      });
    }

    const since = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    );

    const result = await CheckLog.aggregate([
      {
        $match: {
          monitor: monitor._id,
          user: req.user._id,
          checkedAt: { $gte: since }
        }
      },
      {
        $group: {
          _id: null,

          totalChecks: {
            $sum: 1
          },

          successfulChecks: {
            $sum: {
              $cond: [
                { $eq: ["$status", "UP"] },
                1,
                0
              ]
            }
          },

          failedChecks: {
            $sum: {
              $cond: [
                { $eq: ["$status", "DOWN"] },
                1,
                0
              ]
            }
          },

          averageResponseTime: {
            $avg: "$responseTime"
          }
        }
      }
    ]).option({ maxTimeMS: 5000 });

    const stats = result[0] || {
      totalChecks: 0,
      successfulChecks: 0,
      failedChecks: 0,
      averageResponseTime: null
    };

    const uptime = stats.totalChecks > 0
      ? Number(
          (
            stats.successfulChecks /
            stats.totalChecks * 100
          ).toFixed(2)
        )
      : null;

    res.status(200).json({
      monitor: {
        id: monitor._id,
        name: monitor.name,
        status: monitor.status,
        lastChecked: monitor.lastChecked
      },

      stats: {
        totalChecks: stats.totalChecks,

        successfulChecks: stats.successfulChecks,

        failedChecks: stats.failedChecks,

        averageResponseTime:
          stats.averageResponseTime == null
            ? null
            : Math.round(stats.averageResponseTime),

        uptime,

        periodDays: 30
      }
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch monitor statistics"
    });
  }
};