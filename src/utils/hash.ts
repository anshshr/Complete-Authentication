import crypto from "node:crypto";

export default function generateHash(value: string) {
  const hash = crypto.createHash("sha256").update(value).digest("hex");

  return hash;
}
