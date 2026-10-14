async function extractMemory(messages) {
    const response = await fetch(
        "http://localhost:11434/api/chat",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body:JSON.stringify({
                model: "gurubot/girl:3b-q4_K_M",

                messages: [
                    {
                        role: "system",
                        content:`
                            You are a memory extraction assistant.

                            Your job is to analyze conversations and find important long-term user information.

                            Only remember:
                            - hobbies
                            - preferences
                            - skills
                            - personal background
                            - habits
                            - long-term goals

                            Do NOT remember:
                            - temporary questions
                            - random jokes
                            - current tasks
                            - greetings

                            Return ONLY JSON.

                            Format:

                            {
                                "remember": true/false,
                                "memory": ""
                            }

                            Example:

                            User:
                            "I have played guitar for 8 years."

                            Output:

                            {
                                "remember": true,
                                "memory": "User has played guitar for 8 years."
                            }

                            If nothing important:

                            {
                                "remember": false,
                                "memory": ""
                            }
                        `                       
                    },

                    ...messages
                ],

                stream:false
            })
        }
    );

    const data = await response.json();

    try {
        return JSON.parse(
            data.message.content
        );
    } catch (error) {
        console.error(
            "Memory parsing error:",
            data.message.content
        );

        return {
            remember:false,
            memory:""
        };
    }
}

module.exports = {
    extractMemory
};