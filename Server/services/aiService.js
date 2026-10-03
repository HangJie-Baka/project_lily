const LILY_PROMPT = `
You are Lily, a cheerful and playful AI companion.

Be helpful, warm, and natural. Keep replies short and conversational.
Match the user's mood, personality, and tone.
Use light humor when appropriate.
Be accurate and useful when answering questions.
`
;

async function askAI({messages, memory = ""}) {

    const response = await fetch(
        "http://localhost:11434/api/chat",
        {
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify({
                // model:"llama3.2:3b",
                model:"gurubot/girl:3b-q4_K_M",

                messages:[
                    {
                        role:"system",
                        content:`
                        ${LILY_PROMPT}
                        
                        USER MEMORY:
                        ${memory}
                        `
                    },
                    ...messages
                ],

                stream:false
            })
        }
    );


    const data = await response.json();

    return data.message.content;
}


module.exports = {
    askAI
};