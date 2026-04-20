#!/usr/bin/env node
import path from "path";
import mongoose from "mongoose";
import config from "../config/index.js";
import connectDB from "../config/dp.js";
import User from "../models/User.js";
import promoService from "../services/promo.service.js";

const usage = `Usage: node generatePromoMagicLink.js email@example.com [campaign] [expiryMinutes]`;

const run = async () => {
  const email = process.argv[2];
  const campaign = process.argv[3];
  const expiryMinutesArg = process.argv[4];

  if (!email) {
    console.error(usage);
    process.exit(1);
  }

  await connectDB(config.mongoURI);

  const normalizedEmail = (email || "").toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    console.error("User not found for", normalizedEmail);
    process.exit(1);
  }

  const expiryMinutes = expiryMinutesArg ? parseInt(expiryMinutesArg, 10) : undefined;

  const { token, expiresInMinutes } = await promoService.generatePromoMagicLinkToken({ userId: user._id, campaign, expiryMinutes });

  const link = `${config.frontendBaseUrl}/promo/magic-login?token=${encodeURIComponent(token)}`;

  console.log("Magic link:", link);
  console.log("Expires in minutes:", expiresInMinutes);

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
