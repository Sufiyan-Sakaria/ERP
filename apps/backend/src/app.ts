import express from "express";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import { globalErrorHandler } from "./middlewares/globalErrorHandler";
import routes from "./routes/index";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// all routes
app.use("/api", routes);

// 404 handler (must be before error handler)
app.use(notFoundHandler);

// global error handler (last)
app.use(globalErrorHandler);

export default app;
