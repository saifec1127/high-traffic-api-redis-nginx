const User = require("../models/User");
const sendResponse = require("../utils/apiResponse");
const { redisClient } = require("../config/redisClient");

// Cache key define kar rahe hain
const USERS_CACHE_KEY = "users:list";

// Create User
const createUser = async (req, res, next) => {
  try {
    const { name, email, age } = req.body;

    if (!name || !email) {
      return sendResponse(res, 400, false, "Name and email are required");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return sendResponse(res, 409, false, "User with this email already exists");
    }

    const user = await User.create({
      name,
      email,
      age,
    });

    // Naya user create hua hai, to purani users list cache invalid kar do
    await redisClient.del(USERS_CACHE_KEY);

    return sendResponse(res, 201, true, "User created successfully", user);
  } catch (error) {
    next(error);
  }
};

// Show All Users
const getUsers = async (req, res, next) => {
  try {
    // Pehle Redis cache me users list check karo
    const cachedUsers = await redisClient.get(USERS_CACHE_KEY);

    if (cachedUsers) {
      return sendResponse(
        res,
        200,
        true,
        "Users fetched successfully from redis cache",
        JSON.parse(cachedUsers)
      );
    }

    // Cache miss hua to MongoDB se data lao
    const users = await User.find().sort({ createdAt: -1 });

    // 60 seconds ke liye Redis me cache save karo
    await redisClient.setEx(USERS_CACHE_KEY, 60, JSON.stringify(users));

    return sendResponse(
      res,
      200,
      true,
      "Users fetched successfully from database",
      users
    );
  } catch (error) {
    next(error);
  }
};

// Delete User
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return sendResponse(res, 404, false, "User not found");
    }

    // Delete ke baad users list cache invalid kar do
    await redisClient.del(USERS_CACHE_KEY);

    return sendResponse(res, 200, true, "User deleted successfully", deletedUser);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  getUsers,
  deleteUser,
};