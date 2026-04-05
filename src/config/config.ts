import dotenv from "dotenv";

dotenv.config();

if (!process.env.GITHUB_CLIENT_ID) {
  throw new Error("Github cliend ID is required");
}
if (!process.env.GITHUB_CLIENT_SECRET) {
  throw new Error("Github cliend secret is required");
}
if (!process.env.LINKEDIN_CLIENT_ID) {
  throw new Error("LINKEDIN cliend ID is required");
}
if (!process.env.LINKEDIN_CLIENT_SECRET) {
  throw new Error("LINKEDIN cliend secret is required");
}

if (!process.env.DATABASE_URL) {
  throw new Error("Database url is required");
}
if (!process.env.ACCESS_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET is required");
}
if (!process.env.REFRESH_TOKEN_SECRET) {
  throw new Error("REFRESH_TOKEN_SECRET is required");
}
if (!process.env.GOOGLE_CLIENT_ID) {
  throw new Error("GOOGLE_CLIENT_ID is required");
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
  throw new Error("GOOGLE_CLIENT_SECRET is required");
}
if (!process.env.GOOGLE_REFRESH_TOKEN) {
  throw new Error("GOOGLE_REFRESH_TOKEN is required");
}
if (!process.env.GOOGLE_EMAIL) {
  throw new Error("GOOGLE_EMAIL is required");
}

if (!process.env.PORT) {
  throw new Error("PORT is required");
}

export const appConfig = {
  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET,
  LINKEDIN_CLIENT_ID: process.env.LINKEDIN_CLIENT_ID,
  LINKEDIN_CLIENT_SECRET: process.env.LINKEDIN_CLIENT_SECRET,
  DATABASE_URL: process.env.DATABASE_URL,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
  PORT: process.env.PORT,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
  GOOGLE_EMAIL: process.env.GOOGLE_EMAIL,
};
