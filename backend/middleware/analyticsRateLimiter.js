import rateLimit from "express-rate-limit";

const analyticsRateLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 30,

  standardHeaders: "draft-7",

  legacyHeaders: false,

  keyGenerator: (req) => {
    return req.user._id.toString();
  },

  message: {
    message: "Too many analytics requests. Please try again later."
  }
});

export default analyticsRateLimiter;