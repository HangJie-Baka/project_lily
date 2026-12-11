const Chat = require("../models/Chat");
const {askAI} = require("../services/aiService");
const Memory = require("../models/memory");
const {extractMemory} = require("../services/memoryServices");
const { getActiveUserId } = require("../services/identityService");

// Get all chat
const getAllChats = async (req, res) => {
    try {
        const userId = await getActiveUserId();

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

        let memory = await Memory.findOne({
            userId: "demo-user"
        });

        const userMemory = memory 
            ? memory.memories.join("\n")
            : "";

        // Call AI
        const reply = await askAI({
            messages,
            memory: userMemory
        });

        const memoryResult = await extractMemory(messages);

        if (memoryResult.remember) {

            let memory = await Memory.findOne({
                userId:"demo-user"
            });


            if (!memory) {

                memory = await Memory.create({
                    userId:"demo-user",
                    memories:[]
                });

            }


            if (!memory.memories.includes(memoryResult.memory)) {

                memory.memories.push(
                    memoryResult.memory
                );

                await memory.save();

            }
        }
        
        // console.log("Before save:"); //Debugging
        // console.log(chat.messages);

        chat.messages.push(
            userMessage,
            {
                role: "assistant",
                content: reply
            }
        );

        // console.log("After push:"); // Debugging
        // console.log(chat.messages);

        await chat.save();

        // console.log("Saved.");

        // Return response
        res.json({ 
            reply,
            chat
         });
        
    } catch (error) {
        console.error(error);

        res.status(500).json({
            reply: "AI Error"
        });
    }
};

// Handle edit message
const editMessage = async (req, res) => {
    try {
        const { chatId, messageIndex } = req.params;
        const { content } = req.body;

        const chat = await Chat.findById(chatId);

        // console.log("EDIT CHAT VERSION:", chat.__v); // Debugging

        if (!chat) {
            return res.status(404).json({
                message: "Chat not found"
            });
        }

        const index = Number(messageIndex);

        if (
            Number.isNaN(index) || 
            index < 0 ||
            index >= chat.messages.length
        ) {
            return res.status(400).json({
                message: "Invalid message index"
            });
        }

        if (chat.messages[index].role !== 'user') {
            return res.status(400).json({
                message: 'Only user messages can be edited'
            });
        }

        // Update the user message
        chat.messages[index].content = content.trim();

        // remove everthing after the edited message
        chat.messages = chat.messages.slice(0, index +1);

        // Get memory
        let memory = await Memory.findOne({
            userId: "demo-user"
        });

        const userMemory = memory
            ? memory.memories.join('\n')
            : '';

        // Ask Ai for new response
        const reply = await askAI({
            messages: chat.messages,
            memory : userMemory
        })

        // Add the new AI response
        chat.messages.push({
            role: 'assistant',
            content: reply
        });

        // console.log("BEFORE EDIT SAVE VERSION:", chat.__v); // Debugging
        // Save the updated chat
        await chat.save();

        res.json({
            reply,
            chat
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message:'Server error'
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
    editMessage,
    deleteChat
};