import {API_URL} from "./config";

async function readJson(res) {
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

export async function getIdentity() {
    const res = await fetch(`${API_URL}/api/identity`);
    return readJson(res);
}

export async function selectUser(userId) {
    const res = await fetch(`${API_URL}/api/identity`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({userId})
    });

    return readJson(res);
}

export async function createUser(displayName) {
    const res = await fetch(`${API_URL}/api/users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({displayName})
    });

    return readJson(res);
}