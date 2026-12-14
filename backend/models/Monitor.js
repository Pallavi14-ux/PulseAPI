import mongoose from "mongoose";

const monitorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },

    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048
    },

    method: {
      type: String,
      enum: ["GET", "HEAD"],
      default: "GET"
    },

    interval: {
      type: Number,
      enum: [1, 5, 10, 15, 30, 60],
      default: 5
    },

    status: {
      type: String,
      enum: ["UP", "DOWN", "PENDING"],
      default: "PENDING"
    },

    responseTime: {
      type: Number,
      default: null
    },
    
    statusCode: {
  type: Number,
  default: null
},

errorMessage: {
  type: String,
  default: null
},
    lastChecked: {
      type: Date,
      default: null
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);
monitorSchema.index({
  isActive: 1,
  lastChecked: 1
});
const Monitor = mongoose.model(
  "Monitor",
  monitorSchema
);

export default Monitor;