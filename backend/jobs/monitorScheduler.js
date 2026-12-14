import cron from "node-cron";
import Monitor from "../models/Monitor.js";

import {
  executeMonitorCheck
} from "../services/checkService.js";

let schedulerRunning = false;
let schedulerTask = null;

const runScheduledChecks = async () => {

  if (schedulerRunning) {
    return;
  }

  schedulerRunning = true;

  let cursor = null;

  try {
    const now = new Date();

    cursor = Monitor.find({
      isActive: true,

      $or: [
        { lastChecked: null },
        {
          $expr: {
            $lte: [
              {
                $add: [
                  "$lastChecked",
                  {
                    $multiply: [
                      "$interval",
                      60,
                      1000
                    ]
                  }
                ]
              },
              now
            ]
          }
        }
      ]
    })
      .sort({ lastChecked: 1 })
      .cursor();

    for await (const monitor of cursor) {
      try {
        const result = await executeMonitorCheck(
          monitor,
          { scheduled: true }
        );

        if (!result.skipped) {
          console.log(
            `[Scheduler] ${monitor._id} | ` +
            `${result.monitor.status} | ` +
            `${result.monitor.responseTime ?? "N/A"} ms`
          );
        }

      } catch (error) {
        console.error(
          `[Scheduler] Monitor check failed: ${monitor._id}`
        );
      }
    }

  } catch (error) {
    console.error(
      "[Scheduler] Error:",
      error.message
    );

  } finally {

    try {
      if (cursor) {
        await cursor.close();
      }
    } catch (error) {
      console.error("[Scheduler] Cursor cleanup failed");
    } finally {
      schedulerRunning = false;
    }
  }
};

// Start automatic monitoring
export const startMonitorScheduler = () => {

  if (schedulerTask) {
    return schedulerTask;
  }

  schedulerTask = cron.schedule(
    "* * * * *",
    runScheduledChecks,
    {
      timezone: "UTC"
    }
  );

  console.log(
    "Automatic monitoring scheduler started"
  );

  return schedulerTask;
};

// Stop future scheduled executions
export const stopMonitorScheduler = async () => {

  if (schedulerTask) {
    await schedulerTask.stop();

    schedulerTask = null;

    console.log(
      "Automatic monitoring scheduler stopped"
    );
  }
};