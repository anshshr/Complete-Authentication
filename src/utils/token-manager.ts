import   jwt from "jsonwebtoken";
import { appConfig } from "../config/config.js";

export class TokenManager {
  static instance: TokenManager;

  static getInstance() {
    if (!this.instance) {
      this.instance = new TokenManager();
    }
    return this.instance;
  }

  // generate acces token
  generateAccessToken(payload: object) {
    return jwt.sign(payload, appConfig.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    });
  }

  // generate refresh token
  generateRefreshToken(payload: object) {
    // generate refresh token using jwt

    return jwt.sign(payload, appConfig.REFRESH_TOKEN_SECRET, {
      expiresIn: "7d",
    });
  }

  // verify access token
  verifyAccessToken(token: string) {
    try {
      const decoded = jwt.verify(token, appConfig.ACCESS_TOKEN_SECRET);
      return decoded;
    } catch (err) {
      return null;
    }
  }

  
  // verify refresh token
  verifyRefreshToken(token: string) {
    try {
      const decoded = jwt.verify(token, appConfig.REFRESH_TOKEN_SECRET);
      return decoded;
    } catch (err) {
      return null;
    }
  }
}
