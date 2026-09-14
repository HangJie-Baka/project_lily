import { API_URL } from "./config";

export async function getAllChats() {
    const res = await fetch(`${API_URL}/api/chats`);
    return await res.json();
}

export async function getChatById(chatId) {
    const res = await fetch(`${API_URL}/api/chats/${chatId}`);
    return await res.json();
}

export async function createChat() {
    const res = await fetch(`${API_URL}/api/chats`, {
        method : "POST",
        headers: {
            "Content-Type": "application/json"
        }
    });

    return await res.json()
}

export async function sendChatMessage(chatId, messages) {
    const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            chatId,
            messages
        })
    });

    return await res.json();
}

export async function deleteChat(chatId) {
    const res = await fetch(`${API_URL}/api/chats/${chatId}`, {
        method: "DELETE"
    });

    return await res.json();
}

export async function editMessage(chatId, messageIndex, content) {
    const res = await fetch(
        ` ${API_URL}/api/chats/${chatId}/messages/${messageIndex}`,
        {
            method: "PUT",
            header: {
                'Content-Type': "application/json"
            },
            body: JSON.stringify({
                content
            })
        }
    );

    return await res.json();
}