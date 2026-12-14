import Monitor from "../models/Monitor.js";
import CheckLog from "../models/CheckLog.js";

// GET overall dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const since = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    );

    const [monitors, logStats] = await Promise.all([
      Monitor.find({
        user: userId
      })
        .select("_id status isActive")
        .lean(),

      CheckLog.aggregate([
        {
          $match: {
            user: userId,
            checkedAt: { $gte: since }
          }
        },

        // Include only monitors that still exist
        {
          $lookup: {
            from: Monitor.collection.name,
            localField: "monitor",
            foreignField: "_id",
            as: "monitorInfo"
          }
        },
        {
          $unwind: "$monitorInfo"
        },
        {
          $match: {
            "monitorInfo.user": userId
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
      ]).option({ maxTimeMS: 5000 })
    ]);

    const totalMonitors = monitors.length;

    const onlineMonitors = monitors.filter(
      monitor => monitor.status === "UP"
    ).length;

    const offlineMonitors = monitors.filter(
      monitor => monitor.status === "DOWN"
    ).length;

    const pendingMonitors = monitors.filter(
      monitor => monitor.status === "PENDING"
    ).length;

    const activeMonitors = monitors.filter(
      monitor => monitor.isActive
    ).length;

    const pausedMonitors =
      totalMonitors - activeMonitors;

    const stats = logStats[0] || {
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
      totalMonitors,
      onlineMonitors,
      offlineMonitors,
      pendingMonitors,
      activeMonitors,
      pausedMonitors,

      totalChecks: stats.totalChecks,

      successfulChecks: stats.successfulChecks,

      failedChecks: stats.failedChecks,

      averageResponseTime:
        stats.averageResponseTime == null
          ? null
          : Math.round(stats.averageResponseTime),

      uptime,

      periodDays: 30
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics"
    });
  }
};


// GET response time chart data
export const getResponseTimeAnalytics = async (
  req,
  res
) => {
  try {
    const userId = req.user._id;

    const hours = Number(req.query.hours ?? 24);

    if (![24, 168, 720].includes(hours)) {
      return res.status(400).json({
        message: "Hours must be 24, 168 or 720"
      });
    }

    const since = new Date(
      Date.now() - hours * 60 * 60 * 1000
    );

    const dateFormat = hours === 24
      ? "%Y-%m-%dT%H:00:00Z"
      : "%Y-%m-%dT00:00:00Z";

    const results = await CheckLog.aggregate([
      {
        $match: {
          user: userId,
          checkedAt: { $gte: since }
        }
      },
      {
        $lookup: {
          from: Monitor.collection.name,
          localField: "monitor",
          foreignField: "_id",
          as: "monitorInfo"
        }
      },
      {
        $unwind: "$monitorInfo"
      },
      {
        $match: {
          "monitorInfo.user": userId
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: dateFormat,
              date: "$checkedAt",
              timezone: "UTC"
            }
          },

          averageResponseTime: {
            $avg: "$responseTime"
          },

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
          }
        }
      },
      {
        $sort: {
          _id: 1
        }
      }
    ]).option({ maxTimeMS: 5000 });

    const data = results.map(item => ({
      time: item._id,

      responseTime:
        item.averageResponseTime == null
          ? null
          : Math.round(item.averageResponseTime),

      totalChecks: item.totalChecks,

      uptime: Number(
        (
          item.successfulChecks /
          item.totalChecks * 100
        ).toFixed(2)
      )
    }));

    res.status(200).json({
      hours,
      data
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch response time analytics"
    });
  }
};


// GET recent health check activity
export const getRecentChecks = async (req, res) => {
  try {
    const userId = req.user._id;

    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: "Invalid limit"
      });
    }

    const since = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000
    );

    const logs = await CheckLog.aggregate([
      {
        $match: {
          user: userId,
          checkedAt: { $gte: since }
        }
      },
      {
        $sort: {
          checkedAt: -1,
          _id: -1
        }
      },
      {
        $lookup: {
          from: Monitor.collection.name,
          localField: "monitor",
          foreignField: "_id",
          as: "monitorInfo"
        }
      },
      {
        $unwind: "$monitorInfo"
      },
      {
        $match: {
          "monitorInfo.user": userId
        }
      },
      {
        $limit: limit
      },
      {
        $project: {
          monitor: 1,
          monitorName: "$monitorInfo.name",
          url: "$monitorInfo.url",
          status: 1,
          statusCode: 1,
          responseTime: 1,
          errorMessage: 1,
          checkedAt: 1
        }
      }
    ]).option({ maxTimeMS: 5000 });

    res.status(200).json({
      count: logs.length,
      logs
    });

  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to fetch recent checks"
    });
  }
};