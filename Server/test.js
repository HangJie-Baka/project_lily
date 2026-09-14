const { askAI } = require("./services/aiService");


async function test(){

    const reply = await askAI([
        {
            role:"user",
            content:"Hello Lily"
        }
    ]);

    console.log(reply);
}


test();