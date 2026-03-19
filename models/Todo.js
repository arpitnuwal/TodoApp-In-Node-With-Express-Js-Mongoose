const mongoose = require("mongoose");

const todoSchema = new mongoose.Schema({
    task: String,
    userId: String
});

module.exports = mongoose.model("Todo", todoSchema);