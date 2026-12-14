import rateLimit from "express-rate-limit";

const checkRateLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 10,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  keyGenerator: (req) => {
    return req.user._id.toString();
  },

  message: {
    message: "Too many health check requests. Please try again later."
  }
});

export default checkRateLimiter;