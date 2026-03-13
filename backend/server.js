const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ================= DATABASE CONNECTION =================
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "admin",   // 🔴 Make sure this is correct
    database: "sec_project"
});

db.connect((err) => {
    if (err) {
        console.error("❌ MySQL Connection Failed:", err);
        process.exit(1);
    }
    console.log("✅ MySQL Connected Successfully");
});

// ================= REGISTER ROUTE =================
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check if email already exists
        db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {

            if (err) {
                console.error("SELECT ERROR:", err);
                return res.status(500).json({ message: "Database Error" });
            }

            if (results.length > 0) {
                return res.status(400).json({ message: "Email already registered" });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert user
            db.query(
                "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
                [name, email, hashedPassword],
                (err, result) => {

                    if (err) {
                        console.error("INSERT ERROR:", err);
                        return res.status(500).json({ message: "Registration Failed" });
                    }

                    res.status(201).json({ message: "Registration Successful" });
                }
            );
        });

    } catch (error) {
        console.error("SERVER ERROR:", error);
        res.status(500).json({ message: "Server Error" });
    }
});

// ================= LOGIN ROUTE =================
app.post("/login", (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {

            if (err) {
                console.error("LOGIN SELECT ERROR:", err);
                return res.status(500).json({ message: "Database Error" });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: "User Not Found" });
            }

            const user = results[0];

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(401).json({ message: "Invalid Password" });
            }

            res.status(200).json({
                message: "Login Successful",
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });
        });

    } catch (error) {
        console.error("LOGIN SERVER ERROR:", error);
        res.status(500).json({ message: "Server Error" });
    }
});

// ================= START SERVER =================
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});