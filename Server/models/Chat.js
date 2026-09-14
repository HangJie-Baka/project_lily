const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
    role: {
        type: String, 
        required: true,
        enum: ["user", "assistant"]
    },
    content: {
        type: String,
        required: true
    }
}, {_id: false});

const chatSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            index: true
        },
        title: {
            type: String, 
            default: "New chat"
        },
        messages: {
            type: [messageSchema],
            default: []
        }
    }, {timestamps: true}
);

module.exports = mongoose.model("Chat", chatSchema);