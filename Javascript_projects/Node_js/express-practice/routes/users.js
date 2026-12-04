const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    users: [
      { id: 1, name: "John" },
      { id: 2, name: "Jane" }
    ]
  });
});

router.get("/:id", (req, res) => {
  res.json({
    message: "Getting a specific user",
    userId: req.params.id
  });
});

module.exports = router;