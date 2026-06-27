import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sendResponse } from "../utils/sendRespons";

// ==========================================
// USER REGISTER
// ==========================================
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, email, password, roleId } = req.body;

    // 1. Guard Clause: Validation
    if (!name || !email || !password || !roleId) {
      throw new AppError("All fields are required", 400);
    }

    // 2. Guard Clause: Check uniqueness
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError("User already exists", 400);
    }

    // 3. Security: Hash password & check if role exists
    const hashedPassword = await bcrypt.hash(password, 10);

    const roleExists = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!roleExists) {
      throw new AppError("The assigned role does not exist", 404);
    }

    // 4. Execution: Persist user
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        roleId,
      },
    });

    // Clean sensitive properties out of the response payload
    const { password: _, ...userWithoutPassword } = newUser;

    return sendResponse(res, {
      success: true,
      statusCode: 201,
      message: "User created successfully",
      data: userWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// USER LOGIN
// ==========================================
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body;

    // 1. Guard Clause: Check payload data
    if (!email || !password) {
      throw new AppError("All fields are required", 400);
    }

    // 2. Execution: Find user and include their role + permissions
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    // 3. Security: Check hashed password matches input
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("Invalid email or password", 401);
    }

    // 4. Optimization: Flatten user permissions into an easy string array
    const permissions = user.role.permissions.map(
      (p) => `${p.permission.module}:${p.permission.action}`,
    );

    // 5. Auth Token Payload Configuration
    const jwtPayload = {
      id: user.id,
      email: user.email,
      role: user.role.name,
      permissions: permissions,
    };

    // Ensure JWT_SECRET is added to your root .env file!
    const secretKey = process.env.JWT_SECRET || "fallback_local_secret_key";

    const accessToken = jwt.sign(jwtPayload, secretKey, {
      expiresIn: (process.env.JWT_EXPIRES_IN ||
        "1d") as jwt.SignOptions["expiresIn"],
    });

    // Clean up response payload data structure
    const { password: _, role: __, ...userData } = user;

    return sendResponse(res, {
      success: true,
      statusCode: 200,
      message: "Logged in successfully",
      data: {
        user: userData,
        token: accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};
