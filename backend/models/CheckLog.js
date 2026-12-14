import mongoose from "mongoose";

const checkLogSchema = new mongoose.Schema(
  {
    monitor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Monitor",
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["UP", "DOWN"],
      required: true
    },

    statusCode: {
  type: Number,
  min: 100,
  max: 599,
  default: null
},

    responseTime: {
      type: Number,
      default: null
    },

    errorMessage: {
      type: String,
      default: null
    },

    checkedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

checkLogSchema.index({
  monitor: 1,
  checkedAt: -1
});

// Automatically expire logs after 30 days
checkLogSchema.index(
  { checkedAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60 }
);
checkLogSchema.index({
  user: 1,
  checkedAt: -1
});
const CheckLog = mongoose.model(
  "CheckLog",
  checkLogSchema
);

export default CheckLog;