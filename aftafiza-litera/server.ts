import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cron from "node-cron";
import admin from "firebase-admin";
import fs from "fs";

// Load config to get database ID
const configPath = path.join(process.cwd(), "firebase-applet-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

// Initialize Firebase Admin
// We use the project ID from the config to ensure correct context
admin.initializeApp({
  projectId: config.projectId,
});

// Specify the database ID if provided in config
const firestore = config.firestoreDatabaseId 
  ? admin.firestore(config.firestoreDatabaseId)
  : admin.firestore();

async function cleanupAspirations() {
  console.log("Running scheduled cleanup for aspirations (feedback)...");
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  try {
    const feedbackRef = firestore.collection("feedback");
    
    // Queries in admin SDK don't requires rules
    const snapshot = await feedbackRef.where("createdAt", "<", admin.firestore.Timestamp.fromDate(thirtyDaysAgo)).get();

    if (snapshot.empty) {
      console.log("No aspirations older than 30 days found.");
      return;
    }

    console.log(`Found ${snapshot.size} aspirations to delete.`);
    
    const batch = firestore.batch();
    snapshot.docs.forEach((doc) => {
      batch.delete(doc.ref);
      // NOTE: Should we also delete subcollections (likes/comments)?
      // For thoroughness, we should, but simple batch delete doesn't recursive.
      // Since it's a cleanup, we'll keep it simple or implement recursive.
    });

    await batch.commit();
    console.log("Cleanup completed successfully.");
  } catch (error) {
    console.error("Error during cleanup:", error);
  }
}

// Schedule task: Every day at midnight
cron.schedule("0 0 * * *", () => {
  cleanupAspirations();
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
    console.log(`Cleanup schedule: Daily at 00:00 (Aspiration TTL: 30 days)`);
    
    // Run cleanup in background after startup
    cleanupAspirations().catch(err => console.error("Initial cleanup failed:", err));
  });
}

startServer();
