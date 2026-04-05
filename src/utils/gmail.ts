import nodemailer from "nodemailer";
import { appConfig } from "../config/config.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    type: "OAuth2",
    user: appConfig.GOOGLE_EMAIL,
    clientId: appConfig.GOOGLE_CLIENT_ID,
    clientSecret: appConfig.GOOGLE_CLIENT_SECRET,
    refreshToken: appConfig.GOOGLE_REFRESH_TOKEN,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.error(error);
  } else {
    console.log("Gmail transporter is ready to send emails");
  }
});

const sendEmail = async (
  to: string,
  subject: string,
  text: string,
  html: string,
) => {
  try {
    const info = await transporter.sendMail({
      from: appConfig.GOOGLE_EMAIL,
      to,
      subject,
      text,
      html,
    });
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

export default sendEmail;
