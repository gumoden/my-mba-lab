const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, "tasks.json");

// Serve only the front-end files. Serving the whole folder would also expose
// server.js, package.json and the tasks.json database.
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.use("/js", express.static(path.join(__dirname, "js")));
for (const file of ["index.html", "todo.css", "todo.js"]) {
    app.get("/" + file, (req, res) => res.sendFile(path.join(__dirname, file)));
}

// Parse incoming JSON from the browser
app.use(express.json());

// GET /tasks — load tasks from file
app.get("/tasks", (req, res) => {
    if (!fs.existsSync(DB_FILE)) {
        return res.json([]);
    }
    const data = fs.readFileSync(DB_FILE, "utf-8");
    res.json(JSON.parse(data));
});

// POST /tasks — save tasks to file
app.post("/tasks", (req, res) => {
    const tasks = req.body;
    if (!Array.isArray(tasks)) {
        return res.status(400).json({ error: "Expected an array of tasks." });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(tasks, null, 2));
    res.json({ success: true });
});

// Listen on localhost only, so other devices on your network can't read or overwrite tasks.
app.listen(PORT, "127.0.0.1", () => {
    console.log("Server running at http://localhost:" + PORT);
});
