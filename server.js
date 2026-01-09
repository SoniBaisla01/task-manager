const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const db = new sqlite3.Database("./database.db");

app.use(bodyParser.json());
app.use(cors());
app.use(express.static("public"));

// Create tables
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT,
    password TEXT
)`);

db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    user_id INTEGER
)`);

// SIGN UP
app.post("/signup", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.json({ message: "All fields required" });
    }

    db.run(
        "INSERT INTO users (email, password) VALUES (?, ?)",
        [email, password],
        () => res.json({ message: "Signup successful" })
    );
});

// LOGIN
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    db.get(
        "SELECT * FROM users WHERE email=? AND password=?",
        [email, password],
        (err, user) => {
            if (user) {
                res.json({ success: true, userId: user.id });
            } else {
                res.json({ success: false });
            }
        }
    );
});

// ADD TASK
app.post("/task", (req, res) => {
    const { title, userId } = req.body;

    db.run(
        "INSERT INTO tasks (title, user_id) VALUES (?, ?)",
        [title, userId],
        () => res.json({ message: "Task added" })
    );
});

// GET TASKS
app.get("/tasks/:userId", (req, res) => {
    db.all(
        "SELECT * FROM tasks WHERE user_id=?",
        [req.params.userId],
        (err, rows) => res.json(rows)
    );
});

// DELETE TASK
app.delete("/task/:id", (req, res) => {
    db.run("DELETE FROM tasks WHERE id=?", [req.params.id]);
    res.json({ message: "Deleted" });
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
