const User = require("../models/User");
const Setting = require("../models/Setting");

const DEFAULT_USER = {
    userId: "guest_user",
    displayName: "Guest"
};

let activeUserIdCache = null;
let seeded = false;

async function ensureSeed() {
    if (seeded) return;

    const count = await User.countDocuments();

    if (count === 0) {
        await User.create(DEFAULT_USER);
    }

    seeded = true;
}

async function listUsers() {
    await ensureSeed();

    return User.find()
        .sort({displayName:1})
        .select("userId displayName")
        .lean();
}

async function getActiveUserId() {
    await ensureSeed();

    if (activeUserIdCache) return activeUserIdCache;

    const setting = await Setting.findOne({key: "activeUserId"});

    if (setting) {
        const exists = await User.exists({userId: setting.value});

        if (exists) {
            activeUserIdCache = setting.value;
            return activeUserIdCache;
        }
    }

    const fallback = await User.findOne()
        .sort({createdAt: 1})
        .select("userId")
        .lean();

    activeUserIdCache = fallback ? fallback.userId : DEFAULT_USER.userId;

    await Setting.updateOne(
        {key: "activeUserId"},
        {$set: {value: ActiveUserIdCache}},
        {upsert: true}
    );

    return activeUserIdCache;
}

async function setActiveUserId(userId) {
    await ensureSeed();

    const user = await User.findOne({userId}).lean();

    if (!user) {
        const error = new Error("Unknown user");
        error.status = 404;
        throw error;
    }

    await Setting.updateOne(
        {key: "activeUserId"},
        {$set: {value: userId}},
        {upsert: true}
    );

    activeUserIdCache = userId;

    return user;
}

function makeUserId(displayName) {
    return displayName
        .normalize("NFKC")
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");
}

async function addUser(displayName) {
    await ensureSeed();

    const name = String(displayName || "").trim();

    if (!name) {
        const error = new Error("Name is required");
        error.status = 400;
        throw error;
    }

    const userId = makeUserId(name);

    if (!userId) {
        const error = new Error("Name needs at least one letter or number");
        error.status = 400;
        throw error;
    }

    const existing = await User.findOne({
        $or: [{userId}, {displayName: name}]
    }).lean();

    if (existing) {
        const error = new Error("This person already exists");
        error.status = 409;
        throw error;
    }

    const user = await User.create({ userId, displayName: name});

    return user.toObject();
}

module.exports = {
    listUsers,
    getActiveUserId,
    setActiveUserId,
    addUser
};