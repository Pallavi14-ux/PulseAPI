import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (
    !authorization ||
    !authorization.startsWith("Bearer ")
  ) {
    return res.status(401).json({
      message: "No token provided"
    });
  }

  const token = authorization.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }

  // Validate the user ID inside the JWT
  if (
    !decoded ||
    typeof decoded.id !== "string" ||
    !mongoose.isObjectIdOrHexString(decoded.id)
  ) {
    return res.status(401).json({
      message: "Invalid user ID in token"
    });
  }

  try {
    const user = await User.findById(decoded.id)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found"
      });
    }

    req.user = user;

    next();

  } catch (error) {
    console.error(error.message);

    return res.status(500).json({
      message: "Authentication failed"
    });
  }
};

export default protect;