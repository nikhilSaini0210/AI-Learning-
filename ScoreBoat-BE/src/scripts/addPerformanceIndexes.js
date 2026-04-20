import mongoose from "mongoose";
import config from "../config/index.js";
import logger from "../utils/logger.js";

/**
 * Performance Index Migration Script
 *
 * Creates compound indexes on frequently queried collections to improve
 * read performance. Safe to re-run — createIndex() is idempotent.
 *
 * Usage: npm run db:indexes
 */

const indexes = [
  // ExamResult: user history sorted by date, leaderboard queries
  {
    collection: "examresults",
    spec: { user: 1, createdAt: -1 },
    options: { name: "user_createdAt_desc", background: true },
  },
  {
    collection: "examresults",
    spec: { exam: 1, scorePercentage: -1 },
    options: { name: "exam_scorePercentage_desc", background: true },
  },

  // Payment: user payment history filtered by status
  {
    collection: "payments",
    spec: { userId: 1, status: 1, createdAt: -1 },
    options: { name: "userId_status_createdAt_desc", background: true },
  },

  // Subscription: user subscription lookup by plan
  {
    collection: "subscriptions",
    spec: { userId: 1, planType: 1 },
    options: { name: "userId_planType", background: true },
  },

  // Session: user session lookup, TTL cleanup
  {
    collection: "sessions",
    spec: { user: 1, expiresAt: 1 },
    options: { name: "user_expiresAt", background: true },
  },
  {
    collection: "sessions",
    spec: { expiresAt: 1 },
    options: {
      name: "expiresAt_ttl",
      expireAfterSeconds: 0,
      background: true,
    },
  },

  // AiUsage: user usage history
  {
    collection: "aiusages",
    spec: { userId: 1, createdAt: -1 },
    options: { name: "userId_createdAt_desc", background: true },
  },

  // Bookmarks: user bookmarks filtered by type
  {
    collection: "bookmarks",
    spec: { user: 1, bookmarkType: 1 },
    options: { name: "user_bookmarkType", background: true },
  },
];

const run = async () => {
  try {
    logger.info("Connecting to MongoDB...");
    await mongoose.connect(config.mongoURI);
    logger.info("Connected to MongoDB successfully.");

    const db = mongoose.connection.db;

    for (const idx of indexes) {
      try {
        const result = await db
          .collection(idx.collection)
          .createIndex(idx.spec, idx.options);
        logger.info(
          `Index created: ${idx.collection} -> ${result} (${JSON.stringify(idx.spec)})`,
        );
      } catch (err) {
        // Code 85 = IndexOptionsConflict (index exists with different options)
        // Code 86 = IndexKeySpecsConflict
        if (err.code === 85 || err.code === 86) {
          logger.warn(
            `Index already exists with different options on ${idx.collection}: ${idx.options.name}. Skipping.`,
          );
        } else {
          logger.error(
            `Failed to create index on ${idx.collection}: ${err.message}`,
          );
        }
      }
    }

    logger.info("All index operations completed.");
  } catch (err) {
    logger.error("Index migration failed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    logger.info("Database connection closed.");
  }
};

run();
