const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");
const bcrypt = require("bcrypt");

const User = require("./models/User");
const Todo = require("./models/Todo");

const app = express();

// DB Connect
mongoose.connect("mongodb://127.0.0.1:27017/todoApp");

// Middleware
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(session({
    secret: "secret123",
    resave: false,
    saveUninitialized: true
}));

// 🔐 Auth Middleware
function isAuth(req, res, next) {
    if (req.session.userId) next();
    else res.redirect("/");
}

// Routes

// Login Page
app.get("/", (req, res) => {
    res.render("login");
});

// Login
app.post("/login", async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (user && await bcrypt.compare(req.body.password, user.password)) {
        req.session.userId = user._id;
        res.redirect("/dashboard");
    } else {
        res.send("Invalid Login");
    }
});

// Register
app.get("/register", (req, res) => {
    res.render("register");
});

app.post("/register", async (req, res) => {
    const hash = await bcrypt.hash(req.body.password, 10);
    await User.create({ username: req.body.username, password: hash });
    res.redirect("/");
});

// Dashboard
app.get("/dashboard", isAuth, async (req, res) => {
    const todos = await Todo.find({ userId: req.session.userId });
    res.render("dashboard", { todos });
});

// Add Todo
app.post("/add", isAuth, async (req, res) => {
    await Todo.create({
        task: req.body.task,
        userId: req.session.userId
    });
    res.redirect("/dashboard");
});

// Delete
app.get("/delete/:id", async (req, res) => {
    await Todo.findByIdAndDelete(req.params.id);
    res.redirect("/dashboard");
});

// Edit
app.post("/edit/:id", async (req, res) => {
    await Todo.findByIdAndUpdate(req.params.id, { task: req.body.task });
    res.redirect("/dashboard");
});

// Server Start
app.listen(3000, () => console.log("Server running on port 3000"));