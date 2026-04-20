#!/usr/bin/env node
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";
import config from "../config/index.js";
import connectDB from "../config/dp.js";
import promoService from "../services/promo.service.js";

const USAGE = `Usage: node createPromotionalUsers.js <jsonFilePath>\n
JSON must be an array of objects: { email, username?, campaign?, expiresAt?, quota? }`;

const run = async () => {
  const fileArg = process.argv[2];
  if (!fileArg) {
    console.error(USAGE);
    process.exit(1);
  }

  const filePath = path.resolve(process.cwd(), fileArg);
  if (!fs.existsSync(filePath)) {
    console.error("File not found:", filePath);
    process.exit(1);
  }

  let content;
  try {
    content = JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    console.error("Failed to parse JSON:", err.message);
    process.exit(1);
  }

  if (!Array.isArray(content)) {
    console.error("JSON must be an array");
    process.exit(1);
  }

  await connectDB(config.mongoURI);

  const importRunId = uuidv4();

  for (const entry of content) {
    try {
      const { email, username, campaign, expiresAt, quota } = entry;
      const user = await promoService.createPromotionalUser({
        email,
        username,
        campaign,
        expiresAt,
        quota,
        importRunId,
        promoNotes: `imported-run:${importRunId}`,
      });
      console.log(`OK: ${email} -> ${user._id}`);
    } catch (err) {
      console.error(`ERR importing ${entry.email || JSON.stringify(entry)}:`, err.message);
    }
  }

  await mongoose.connection.close();
  console.log("Done.");
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
