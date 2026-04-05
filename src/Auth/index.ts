import express from "express";
import connection from "../config/db.js";
import UserModel from "../models/auth.model.js";
import { appConfig } from "../config/config.js";
import cookieParser from "cookie-parser";
import generateHash from "../utils/hash.js";
import { TokenManager } from "../utils/token-manager.js";
import type { JwtPayload } from "jsonwebtoken";
import SessionModel from "../models/session.model.js";
import sendEmail from "../utils/gmail.js";
import generateOTP from "../utils/otp-generator.js";
import OTPModel from "../models/otp.model.js";
import { rateLimiter } from "../utils/rate-limiter.js";

const app = express();

connection();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

app.get("/", (req, res) => {
  res.send("server is running fine");
});

app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  const existinnguser = await UserModel.findOne({ email });

  if (existinnguser) {
    return res.status(400).json({
      message: "User Already exist",
    });
  }
  const hashedPassword = generateHash(password);
  const otp = generateOTP();

  await sendEmail(
    email,
    "Verify your email",
    `Your OTP is: ${otp}`,
    `<p>Please verify your email and your OTP for the mail is ${otp}</p> `,
  );

  await OTPModel.create({
    email,
    otpHash: generateHash(otp),
  });
  const user = await UserModel.create({ email, password: hashedPassword });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    user,
  });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await UserModel.findOne({ email });

  if (!user) {
    return res.status(401).json({
      message: "User do not exist",
    });
  }

  if (user.verified === false) {
    return res.status(403).json({
      message: "Please verify your email before logging in",
    });
  }

  const hashedPassword = generateHash(password);

  if (hashedPassword != user.password) {
    return res.status(400).json({
      message: "Incorrect Crdentials",
    });
  }

  const refreshToken = TokenManager.getInstance().generateRefreshToken({
    id: user._id,
    email: user.email,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: false,
  });

  const refreshHash = generateHash(refreshToken);

  const session = await SessionModel.create({
    ip: req.ip ?? "",
    refreshTokenHash: refreshHash,
    userId: user._id,
    user_agent: req.headers["user-agent"] as string,
  });

  const accessToken = TokenManager.getInstance().generateAccessToken({
    id: user._id,
    session_id: session._id,
  });

  return res.status(200).json({
    message: "login succesfull",
    accessToken,
  });
});

app.get("/refresh", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    res.status(400).json({
      message: "refresh token is missing",
    });
  }

  const refreshHash = generateHash(refreshToken);

  const session = await SessionModel.findOne({
    refreshTokenHash: refreshHash,
    revoked: false,
  });

  if (!session) {
    return res.status(400).json({
      message: "Invlaid refresh token",
    });
  }

  const response = TokenManager.getInstance().verifyRefreshToken(
    refreshToken,
  ) as JwtPayload;

  if (!response) {
    res.status(403).json({
      message:
        "refresh token is expired or the validation failed or may be missing",
    });
  }
  const user = await UserModel.findOne({ email: response?.email });

  if (!user) {
    return res.status(404).json({
      message: "user not found",
    });
  }

  const accessToken = TokenManager.getInstance().generateAccessToken({
    id: user._id,
    email: user.email,
  });
  const newrefreshToken = TokenManager.getInstance().generateRefreshToken({
    id: user._id,
    email: user.email,
  });

  const newrefreshHash = generateHash(newrefreshToken);
  session.refreshTokenHash = newrefreshHash;
  await session.save();

  // token rotation
  res.cookie("refreshToken", newrefreshToken, {
    httpOnly: true,
    secure: false,
  });

  return res.status(200).json({
    message: "Token refreshed succesfully",
    accessToken,
  });
});

app.get("/logout", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;

  if (!refreshToken) {
    return res.status(400).json({
      message: "refresh token is missing",
    });
  }

  const refreshHash = generateHash(refreshToken);

  const session = await SessionModel.findOne({
    refreshTokenHash: refreshHash,
    revoked: false,
  });

  if (!session) {
    return res.status(404).json({
      message: "No active session found",
    });
  }

  session.revoked = true;
  await session.save();
  res.clearCookie("refreshToken");

  return res.status(200).json({
    message: "Logout Succesfull",
  });
});
app.get("/logout-all", async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(400).json({
      message: "refresh token is missing",
    });
  }

  const refershHash = generateHash(refreshToken);

  const response = TokenManager.getInstance().verifyRefreshToken(
    refreshToken,
  ) as JwtPayload;
  if (!response) {
    return res.status(403).json({
      message:
        "refresh token is expired or the validation failed or may be missing",
    });
  }

  const user = await UserModel.findOne({ email: response.email });

  if (!user) {
    return res.status(400).json({
      message: "User not found",
    });
  }

  await SessionModel.updateMany(
    { userId: user._id },
    {
      revoked: true,
    },
  );

  res.clearCookie("refreshToken");
  return res.status(200).json({
    message: "Logged out from all the devices",
  });
});

app.post("/verify-email", async (req, res) => {
  const { email, otp } = req.body;

  const user = await OTPModel.findOne({ email });

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  if (user.otpHash !== generateHash(otp)) {
    return res.status(400).json({
      message: "Invalid OTP",
    });
  }
  const actualUser = await UserModel.findOne({ email });

  if (!actualUser) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  actualUser.verified = true;
  await actualUser.save();
  await OTPModel.deleteOne({ email });

  return res.status(200).json({
    message: "Email verified successfully",
  });
});

app.listen(appConfig.PORT, (err) => {
  if (err) {
    console.error(err);
  }

  console.log("server is running fine on the PORT 3000");
});
