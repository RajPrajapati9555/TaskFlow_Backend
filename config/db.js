import mongoose from "mongoose";
import dotenv from 'dotenv'

dotenv.config()

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB connected successfully");
    } catch (error) {
        console.error("❌ MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

// 🔁 Ping MongoDB every hour
export const pingDB = () => {
    setInterval(async () => {
        try {
            await mongoose.connection.db.admin().ping();
            console.log("📡 MongoDB ping successful");
        } catch (error) {
            console.error("⚠️ MongoDB ping failed:", error.message);
        }
    }, 60 * 60 * 1000); // 1 hour
};
