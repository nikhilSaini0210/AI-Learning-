import mongoose from "mongoose";
import config from "../config/index.js";
import logger from "../utils/logger.js";
import User from "../models/User.js";

const createDefaultAdmin = async () => {
  try {
    await mongoose.connect(config.mongoURI);
    logger.info("Connected to MongoDB successfully!");

    const adminEmail = config.adminCred.email;
    const adminPassword = config.adminCred.pass;
    const adminUsername = config.adminCred.username;

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      logger.info("Default admin already exists");

      if (!existingAdmin.roles.includes("admin")) {
        existingAdmin.roles.push("admin");
        await existingAdmin.save();
        logger.info("Admin role added to existing user");
      }
    } else {
      const admin = await User.createWithPassword({
        email: adminEmail,
        password: adminPassword,
        username: adminUsername,
      });

      admin.roles = ["admin", "student"];
      admin.isVerified = true;
      admin.verifiedAt = new Date();
      await admin.save();

      logger.info("Default admin created successfully");
      logger.info(`Email: ${adminEmail}`);
      logger.info(`Password: ${adminPassword}`);
      logger.info("IMPORTANT: Change the default password after first login!");
    }

    await mongoose.connection.close();
    logger.info("Database connection closed!!");
  } catch (error) {
    logger.error("Error creating default admin:", error);
    process.exit(1);
  }
};


createDefaultAdmin();