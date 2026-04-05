import mongoose from "mongoose";
import { appConfig } from "./config.js";

export default async function connection() {
  await mongoose
    .connect(appConfig.DATABASE_URL)
    .then(() => {
      console.log("Connected to database");
    })
    .catch((err) => {
      console.log("Error connecting to database", err);
    });
}

