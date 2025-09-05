const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  reportByCategory,
} = require("../controllers/expenseController");

router.use(auth);

router.post("/", createExpense);
router.get("/", getExpenses);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);
router.get("/report", reportByCategory);

module.exports = router;
