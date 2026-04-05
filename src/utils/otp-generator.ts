export default function generateOTP(): string {
  let otp: string = "";

  for (let i = 0; i < 6; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }

  return otp;
}
