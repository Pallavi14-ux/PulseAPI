import Monitor from "../models/Monitor.js";
import CheckLog from "../models/CheckLog.js";
import { checkApiHealth } from "./monitorService.js";

// Shared concurrency guard
const runningChecks = new Set();

export const executeMonitorCheck = async (
  monitor,
  { scheduled = false } = {}
) => {

  const monitorId = monitor._id.toString();

  if (runningChecks.has(monitorId)) {
    return {
      skipped: true,
      reason: "Health check already in progress"
    };
  }

  runningChecks.add(monitorId);

  try {
    // Fetch latest monitor configuration
    const currentMonitor = await Monitor.findOne({
      _id: monitor._id,
      user: monitor.user
    });

    if (!currentMonitor) {
      return {
        skipped: true,
        reason: "Monitor not found"
      };
    }

    // Automatic checks must respect active status
    if (scheduled && !currentMonitor.isActive) {
      return {
        skipped: true,
        reason: "Monitor is paused"
      };
    }

    // Verify interval again before scheduled check
    if (scheduled && currentMonitor.lastChecked) {
      const elapsed =
        Date.now() -
        currentMonitor.lastChecked.getTime();

      const intervalMs =
        currentMonitor.interval * 60 * 1000;

      if (elapsed < intervalMs) {
        return {
          skipped: true,
          reason: "Monitor is not due yet"
        };
      }
    }

    // Perform API health check
    const result = await checkApiHealth(
      currentMonitor.url,
      currentMonitor.method
    );

    const checkedAt = new Date();

    const filter = {
      _id: currentMonitor._id,
      user: currentMonitor.user,
      url: currentMonitor.url,
      method: currentMonitor.method
    };

    if (scheduled) {
      filter.isActive = true;
    }

    // Update latest monitor status
    const updatedMonitor =
      await Monitor.findOneAndUpdate(
        filter,
        {
          $set: {
            status: result.status,
            statusCode: result.statusCode,
            responseTime: result.responseTime,
            errorMessage: result.errorMessage,
            lastChecked: checkedAt
          }
        },
        {
          new: true,
          runValidators: true
        }
      );

    if (!updatedMonitor) {
      return {
        skipped: true,
        reason: "Monitor changed during health check"
      };
    }

    // Save monitoring history
    const log = await CheckLog.create({
      monitor: currentMonitor._id,
      user: currentMonitor.user,
      ...result,
      checkedAt
    });

    return {
      skipped: false,
      monitor: updatedMonitor,
      checkLog: log
    };

  } finally {
    runningChecks.delete(monitorId);
  }
};