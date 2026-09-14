const express = require("express");
const router = express.Router();
const {
    sendMessage, 
    createChat, 
    getAllChats, 
    getChatById, 
    editMessage,
    deleteChat
} = require("../controllers/ChatController");

router.get("/chats", getAllChats);
router.post("/chats", createChat);
router.get("/chats/:id", getChatById);
router.post("/chat", sendMessage);
router.put("/chats/:chatId/messages/:messageIndex", editMessage);
router.delete("/chats/:id", deleteChat);

module.exports = router;