import mongoose from "mongoose";

const Schema = mongoose.Schema;

const SessionSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    ip: {
      type: String,
      required: [true, "Ip is required"],
    },
    refreshTokenHash: {
      type: String,
      required: [true, "refresh token is required"],
    },
    user_agent: {
      type: String,
      required: [true, "User agent is required"],
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const SessionModel = mongoose.model("session", SessionSchema);

export default SessionModel;
