import User from "./user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

/*
REGISTER USER
*/
export const registerUser = async (userData) => {
  const {
    username,
    fullName,
    email,
    password,
    role = "employee",
    department = "",
    phone = "",
    isActive = true
  } = userData;

  if (!username) {
    throw new Error("Username is required");
  }

  // Normalize values
  const normalizedUsername = username.toLowerCase().trim();
  const normalizedEmail = email.toLowerCase().trim();

  // Check if username or email already exists
  const existingUser = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { username: normalizedUsername }
    ]
  });

  if (existingUser) {
    if (existingUser.email === normalizedEmail) {
      throw new Error("User already exists with this email");
    }
    throw new Error("Username is already taken");
  }

  // Hash password using bcrypt
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create new user
  const user = await User.create({
    username: normalizedUsername,
    fullName: fullName.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role,
    department,
    phone,
    isActive
  });

  return {
    _id: user._id,
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    department: user.department,
    phone: user.phone,
    isActive: user.isActive
  };
};

/*
LOGIN USER
*/
export const loginUser = async (loginIdentifier, password) => {
  const identifier = loginIdentifier.toLowerCase().trim();

  // Find user by email or username
  const user = await User.findOne({
    $or: [
      { email: identifier },
      { username: identifier }
    ]
  });

  if (!user) {
    throw new Error("Invalid username/email or password");
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error("User account is inactive");
  }

  // Compare password using bcrypt
  const isPasswordMatch = await bcrypt.compare(password, user.password);

  if (!isPasswordMatch) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT token
  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d"
    }
  );

  return {
    token,
    user: {
      _id: user._id,
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt
    }
  };
};
