const mongoose = require("mongoose");

const memorySchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },

    memories: [
        {
            type: String
        }
    ]
}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Memory",
    memorySchema
);
