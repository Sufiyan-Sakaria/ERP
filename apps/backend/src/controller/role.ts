import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../errors/AppError";
import { sendResponse } from "../utils/sendRespons";

export const createRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;

    if (!name) {
      throw new AppError("Name is required", 400);
    } else {
      const role = await prisma.role.findUnique({
        where: {
          name,
        },
      });
      if (role) {
        throw new AppError("Role already exists", 400);
      } else {
        const newRole = await prisma.role.create({
          data: {
            name,
          },
        });

        return sendResponse(res, {
          success: true,
          statusCode: 201,
          message: "Role created successfully",
          data: newRole,
        });
      }
    }
  } catch (error) {
    next(error);
  }
};
