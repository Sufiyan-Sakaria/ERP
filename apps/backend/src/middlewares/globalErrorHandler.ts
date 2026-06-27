import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError";
import { Prisma } from "../../generated/prisma/client";

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error("🔥 ERROR:", err);

  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: any[] = [];

  // -------------------------
  // Custom App Error
  // -------------------------
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // -------------------------
  // Prisma Known Errors
  // -------------------------
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        statusCode = 409;
        message = `Duplicate value: ${(err.meta?.target as string[])?.join(", ")}`;
        break;

      case "P2003":
        statusCode = 400;
        message = "Foreign key constraint failed (invalid reference).";
        break;

      case "P2025":
        statusCode = 404;
        message = "Record not found.";
        break;

      default:
        statusCode = 400;
        message = err.message;
    }
  }

  // Prisma validation error
  else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Invalid Prisma request data.";
  }

  // Prisma connection issues
  else if (err instanceof Prisma.PrismaClientInitializationError) {
    statusCode = 500;
    message = "Database connection failed.";
  }

  // -------------------------
  // Zod Validation
  // -------------------------
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = "Validation Error";

    errors = err.issues.map((e) => ({
      field: e.path.join("."),
      message: e.message,
    }));
  }

  // -------------------------
  // JWT Errors
  // -------------------------
  else if (err instanceof jwt.JsonWebTokenError) {
    statusCode = 401;
    message = "Invalid token";
  } else if (err instanceof jwt.TokenExpiredError) {
    statusCode = 401;
    message = "Token expired";
  }

  // -------------------------
  // Generic Error
  // -------------------------
  else if (err instanceof Error) {
    message = err.message;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};
