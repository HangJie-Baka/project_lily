const express = require("express");
const router = express.Router();

const {
    getIdentity,
    selectUser,
    createUser
} = require("../controllers/IdentityController");

router.get("/identity", getIdentity);
router.post("/identity", selectUser);
router/post("/users", createUser);

module.exports = router;