// redis package se createClient function import kar rahe hain
const { createClient } = require("redis");

// Redis client create kar rahe hain
// agar .env me REDIS_URL hai to usko use karega
// warna local Redis default URL use karega
const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

// Redis related error aaye to terminal me show ho
redisClient.on("error", (err) => {
  console.error("Redis Client Error:", err.message);
});

// Ye function app start hote time Redis connect karega
const connectRedis = async () => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("Redis connected successfully");
  }
};

module.exports = {
  redisClient,
  connectRedis,
};