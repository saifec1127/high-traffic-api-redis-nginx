const cluster = require("cluster");
const os = require("os");
const dotenv = require("dotenv");

dotenv.config();

const app = require("./app");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redisClient");

const PORT = process.env.PORT || 5000;

// CPU cores ki count nikaal rahe hain
const totalCPUs = os.cpus().length;

if (cluster.isPrimary) {
  console.log(`Primary process ${process.pid} is running`);
  console.log(`Starting ${totalCPUs} workers...`);

  // jitne CPU cores hain utne workers create karenge
  for (let i = 0; i < totalCPUs; i++) {
    cluster.fork();
  }

  // agar koi worker crash ho jaye to naya worker start kar do
  cluster.on("exit", (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died. Starting a new worker...`);
    cluster.fork();
  });
} else {
  // har worker apna server start karega
  const startWorker = async () => {
    try {
      await connectDB();
      await connectRedis();

      app.listen(PORT, () => {
        console.log(`Worker ${process.pid} started on port ${PORT}`);
      });
    } catch (error) {
      console.error(`Worker ${process.pid} failed to start:`, error.message);
      process.exit(1);
    }
  };

  startWorker();
}