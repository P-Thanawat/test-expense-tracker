const pool = require("../db");

const createExpense = async (req, res) => {
  const { title, amount, date, category, notes } = req.body;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      "INSERT INTO expenses (user_id, title, amount, date, category, notes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",
      [userId, title, amount, date, category, notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create expense" });
  }
};

const getExpenses = async (req, res) => {
  const userId = req.user.id;
  const { category, startDate, endDate } = req.query;

  let query = "SELECT * FROM expenses WHERE user_id = $1";
  const params = [userId];

  if (category) {
    params.push(category);
    query += ` AND category = $${params.length}`;
  }
  if (startDate) {
    params.push(startDate);
    query += ` AND date >= $${params.length}`;
  }
  if (endDate) {
    params.push(endDate);
    query += ` AND date <= $${params.length}`;
  }

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch expenses" });
  }
};

const updateExpense = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { title, amount, date, category, notes } = req.body;

  try {
    const result = await pool.query(
      `UPDATE expenses SET title=$1, amount=$2, date=$3, category=$4, notes=$5
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [title, amount, date, category, notes, id, userId]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: "Expense not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update expense" });
  }
};

const deleteExpense = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      "DELETE FROM expenses WHERE id=$1 AND user_id=$2 RETURNING *",
      [id, userId]
    );
    if (!result.rows.length)
      return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete expense" });
  }
};

// Reporting: total expenses per category
const reportByCategory = async (req, res) => {
  const userId = req.user.id;
  const { startDate, endDate } = req.query;

  let query = `SELECT category, SUM(amount) AS total
               FROM expenses WHERE user_id=$1`;
  const params = [userId];

  if (startDate) {
    params.push(startDate);
    query += ` AND date >= $${params.length}`;
  }
  if (endDate) {
    params.push(endDate);
    query += ` AND date <= $${params.length}`;
  }

  query += " GROUP BY category";

  try {
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to generate report" });
  }
};

module.exports = {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  reportByCategory,
};
