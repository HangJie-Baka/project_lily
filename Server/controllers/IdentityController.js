const {
    listUsers,
    getActiveUserId,
    setActiveUserId,
    addUser
} = require("../services/identityService");

function sendError(res, error) {
    console.error(error);

    res.status(error.status || 500).json({
        message: error.status ? error.message : "Server error"
    });
}

const getIdentity = async (req, res) => {
    try {
        const users = await listUsers();
        const activeUserId = await getActiveUserId();
        const activeUser = users.find(
            (user) => user.userId === activeUserId
        ) || null;

        res.json({
            activeUserId,
            activeUser,
            users
        });
    } catch (error) {
        sendError(res, error);
    }
};

const selectUser = async (req, res) => {
    try {
        const {userId} = req.body;

        if (!userId || typeof userId !== "string") {
            return res.status(400).json({
                message: "userId is required"
            });
        }

        const user = await setActiveUserId(userId);
        const users = await listUsers();

        res.json({
            actievUserId: user.userId,
            activeUser: user,
            users
        });
    } catch (error) {
        sendError(res, error);
    }
};

const createUser = async (req, res) => {
    try {
        const {displayName} = req.body;
        const user = await addUser(displayName);
        const users = await listUsers();

        res.status(201).json({
            user,
            users
        });
    } catch (error) {
        sendError(res, error);
    }
};

module.exports = {
    getIdentity,
    selectUser,
    createUser
};