import "dotenv/config";
import bcrypt from "bcryptjs";
import { User } from "../models/index.js";
import { successMessage, errorMessage } from "../utils/apiResponse.js";
import { generateToken } from "../utils/generateToken.js";

const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const existingUser = await User.findOne({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return errorMessage(
        res,
        "An account with this email already exists",
        409,
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
    });

    const token = generateToken(user);

    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    return successMessage(res, "Account created successfully", {
      token,
      user: userResponse,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return errorMessage(res, "Invalid email or password", 401);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return errorMessage(res, "Invalid email or password", 401);
    }

    const token = generateToken(user);

    return successMessage(res, "Login successful", {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { register, login };
