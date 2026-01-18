import User from "../models/userModel.js";
import runValidator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret_here";
const TOKENSEXPIRES = '24h';
const createToken = (userId) => jwt.sign({ userId }, JWT_SECRET, { expiresIn: TOKENSEXPIRES });
// Register User

export async function registerUser(req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: "All fields are required" });
    }

    if (!runValidator.isEmail(email)) {
        return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    if (password.length < 8) {
        return res.status(400).json({ success: false, message: "Password must be at least 8 characters long" });
    }

    try {
        if (await User.findOne({ email })) {
            return res.status(409).json({ success: false, message: "User already exists with this email" });
        }
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashed });
        const token = createToken(user._id);
        res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
}

// Login User
export async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and Password required" });
  }

  try {
    const emailNormalized = email.toLowerCase();

    const user = await User.findOne({ email: emailNormalized });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    const token = createToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
}

// get current user
export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(req.user.id).select("name email");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        res.status(200).json({ success: true, user });
    }
    catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
}

// update user profile

export async function updateUserProfile(req, res) {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ success: false, message: "Name and Email are required" });
    }
    try {
        const exists = await User.findOne({ email, _id: { $ne: req.user.id } });
        if (exists) {
            return res.status(409).json({ success: false, message: "Email already in use by another account" });
        }
        const user = await User.findByIdAndUpdate(req.user.id,
            {
                name,
                email
            },
            { new: true, runValidator: true, select: " name email" }
        );
        res.status(200).json({ success: true, user });

    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
}

// change password function 
export async function changePassword(req, res) {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({ success: false, message: "Pasword Invalid or too short " });
    }
    try {
        const user = await User.findById(req.user.id).select("password");
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        const Match = await bcrypt.compare(currentPassword, user.password);
        if (!Match) {
            return res.status(401).json({ success: false, message: "Current password is incorrect" });
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.status(200).json({ success: true, message: "Password changed successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
}