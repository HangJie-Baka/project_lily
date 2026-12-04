require("dotenv").config();
const connectDB = require("./config/db");

const chatRoutes = require("./Routes/chatRoute");
const memoryRoutes = require("./Routes/memoryRoutes");
const ttsRoutes = require("./Routes/ttsRoute");
const transcribeRoute = require("./Routes/TranscribeRoute");

const {warmVoiceModels} = require("./services/voiceEngine");

const express = require("express");
const cors = require("cors");

// Groq client
// const groq = new Groq({
//     apiKey: process.env.GROQ_API_KEY
// });

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", chatRoutes);
app.use("/api", memoryRoutes);
app.use("/api", ttsRoutes);
app.use("/api", transcribeRoute);

// Connect the database via imported code
connectDB();

app.listen(3000, () => {
    console.log(
        "Server running on port 3000."
    );
});

warmVoiceModels().catch((error) => {
    console.error("[voice] warm-up failed:", error.message);
});