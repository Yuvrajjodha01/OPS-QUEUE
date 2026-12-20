
import sqlite3 from "sqlite3";
import path from "path";
import fs from "fs";

const dataFolder = path.join(process.cwd(), "data");

// Create data folder if it does not exist
if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder);
}

// Database file location
const dbPath = path.join(dataFolder, "ops-queue.db");

// Connect to SQLite
const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.log("Database connection failed:", error.message);
  } else {
    console.log("Connected to SQLite database");
  }
});

export default db;
