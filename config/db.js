const mongoose = require("mongoose");

let db = null;

async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017";
  const dbName = process.env.DB_NAME || "bookstore";

  const conn = await mongoose.createConnection(uri, {
    dbName,
    useNewUrlParser: true,
    useUnifiedTopology: true
  });

  db = conn;
  console.log("Mongo connected:", dbName);
}

function getDB() {
  if (!db) throw new Error("Database not initialized! Call connectDB() first.");
  return db;
}

module.exports = { connectDB, getDB };
