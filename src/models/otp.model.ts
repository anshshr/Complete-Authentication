import mongoose from "mongoose";

const Schema = mongoose.Schema;

const OTPSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    otpHash: {
      type: String,
      required: [true, "OTP is required"],
    },
  },
  {
    timestamps: true,
  },
);

const OTPModel = mongoose.model("otp", OTPSchema);

export default OTPModel;
