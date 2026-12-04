const express = require("express");

const userRouter = require("./routes/users");

const app = express();

// Middleware for logging requests
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();

  console.log(
    `[${timestamp}] ${req.method} ${req.originalUrl}`
  );

  next();
};

// Register middleware
app.use(requestLogger);
app.use(express.json());

// Register routes
app.use("/users", userRouter);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: "Not found"
  });
});

// Start server
app.listen(3000, () => {
  console.log("Server running on port 3000");
});