import { NextFunction, Request, Response } from "express";
import { AppError } from "../errors/AppError";
import { prisma } from "../lib/prisma";

export const createPermission = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { module, action } = req.body;

    // 1. Basic validation
    if (!module || !action) {
      throw new AppError("Module and action are required", 400);
    }

    // 2. Check if the permission already exists using the unique compound key
    const existingPermission = await prisma.permission.findUnique({
      where: {
        module_action: {
          module,
          action,
        },
      },
    });

    if (existingPermission) {
      throw new AppError("This permission already exists", 400);
    }

    // 3. Create the new permission
    const newPermission = await prisma.permission.create({
      data: {
        module,
        action,
      },
    });

    // 4. Send the response cleanly
    return res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Permission created successfully",
      data: newPermission,
    });
  } catch (error) {
    next(error);
  }
};
