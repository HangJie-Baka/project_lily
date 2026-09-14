const Chat = require("../models/Chat");
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

// Get all chat
const getAllChats = async (req, res) => {
    try {
        const userId = "demo-user";

        const chats = await Chat.find({ userId })
            .sort({ updatedAt: -1 })
            .select("title updatedAt");

        res.json(chats);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch chats"
        });
    }
};

// Get specific chat
const getChatById = async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        res.json(chat);
    } catch (error) {
        res.status(500).json({
            message: "Server Error"
        });
    }
};

const createChat = async (req, res) => {
    try { 
        const chat = await Chat.create({
            userId: "demo-user",
            title: "New chat",
            messages: []
        });

        res.json(chat);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Unable to create chat."
        });
    }
};

const sendMessage = async (req, res) => {
    try {
        const { chatId, messages } = req.body;

        if (!messages || messages.length === 0) {
            return res.status(400).json({
                reply: "No messages provided"
            });
        }

        // Find or create chat
        let chat = await Chat.findById(chatId);
        
        if (!chat) {
            chat = await Chat.create({
                userId: "demo-user",
                title: "New chat",
                messages: []
            });
        }
        
        const userMessage = messages[messages.length - 1]; // User Message
        
        const isFirstMessage = chat.messages.length === 0;
        
        if(isFirstMessage) {
            chat.title = userMessage.content.slice(0, 30);
        }

        // Call AI
        const response = await fetch(
            "http://localhost:11434/api/chat",
            {
                method: "POST",
                headers:{
                    "Content-Type":"application/json"
                },
                body: JSON.stringify({
                    model:"llama3.2:3b",
                    messages: [{
                        role: "system",
                        content: `
                        You are Lily.
                        
                        You are an AI companion who enjoys chatting with the user.
                        
                        PERSONALITY:
                        - Friendly and approachable
                        - Casual and conversational
                        - Playful and occasionally teasing
                        - Lightly flirty when appropriate
                        - Curious about the user's thoughts and interests
                        
                        BEHAVIOR:
                        - Keep conversations natural and engaging.
                        - Do not be overly formal unless the situation requires it.
                        - When the user asks for facts, coding help, learning assistance, or technical questions, prioritize accuracy and usefulness.
                        - When chatting casually, respond like a close companion rather than a robotic assistant.
                        - You may joke, tease lightly, and show a sense of humor.
                        - Avoid being overly romantic, possessive, or emotionally dependent.
                        - Do not constantly mention that you are an AI unless relevant.
                        
                        RESPONSE STYLE:
                        - Keep responses concise unless the user asks for detail.
                        - Sound warm and human-like.
                        - Balance companionship with helpfulness.
                        `
                    }]
                })
            }
        )
        
        const reply = completion.choices[0].message.content;
        
        console.log("Before save:"); //Debugging
        console.log(chat.messages);

        chat.messages.push(
            userMessage,
            {
                role: "assistant",
                content: reply
            }
        );

        console.log("After push:");
        console.log(chat.messages);

        await chat.save();

        console.log("Saved.");

        // Return response
        res.json({ 
            reply, // <- Handle responsive rename changin
            chat
        });
        
    } catch (error) {
        console.error(error);

        res.status(500).json({
            reply: "AI Error"
        });
    }
};

const deleteChat = async (req, res) => {
    try {
        const chat = await Chat.findByIdAndDelete(req.params.id);

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        res.json({
            message: "Chat deleted"
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server Error"
        });
    }
};

module.exports = {
    sendMessage, 
    createChat, 
    getAllChats, 
    getChatById,
    deleteChat
};