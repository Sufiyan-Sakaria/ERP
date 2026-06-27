import { Response } from "express";

type TResponse<T> = {
  success?: boolean;
  statusCode?: number;
  message?: string;
  data?: T;
};

export const sendResponse = <T>(
  res: Response,
  { success = true, statusCode = 200, message = "Success", data }: TResponse<T>,
) => {
  return res.status(statusCode).json({
    success,
    message,
    data,
  });
};
