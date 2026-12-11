const Memory = require("../models/memory");
const { getActiveUserId } = require("../services/identityService");

const getMemory = async (req, res) => {
    try {
        let memory = await Memory.findOne({
            userId: "demo-user"
        });

        if (!memory) {
            memory = await Memory.create({
                userId: await getActiveUserId(),
                memories: []
            });
        }

        res.json(memory);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const addMemory = async (req, res) => {
    try {
        const {content} = req.body;

        let memory = await Memory.findOne({
            userId: "demo-user"
        });

        if (!memory) {
            memory = await Memory.create({
                userId: "demo-user",
                memories: []
            });
        }

        memory.memories.push(content);

        await memory.save();

        res.json({
            message: "Memory added",
            memory
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    getMemory, addMemory
};