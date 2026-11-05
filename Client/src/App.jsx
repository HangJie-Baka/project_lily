import { useState, useEffect } from "react";
import ChatPanel from "./components/ChatPanel"
import Sidebar from "./components/Sidebar";
import { API_URL } from "./api/config";
import { getAllChats, getChatById, createChat, deleteChat } from "./api/chatApi";
import "./App.css"
import Companion from "./companion/companion";

function App() {
  const [chats, setChats] = useState([]);
  const [ currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);

  // Handle reply in electron
  const aiReply = [...messages]
  .reverse()
  .find((message) => message.role === "assistant")?.content
  || "Hello~!";

  useEffect(() => {
    const fetchChats = async () => {
      const data = await getAllChats();
      setChats(data); 
    };

    fetchChats();
  }, []);

  useEffect(() => {
    console.log("Current Chat:", currentChatId)
    // console.log("Input Ref:", inputRef.current);

    if (!currentChatId) return;

    const fetchChat = async () => {
      const res = await fetch(
        `${API_URL}/api/chats/${currentChatId}`
      );

      const data = await res.json();
      setMessages(data.messages);
    };

    fetchChat();
  }, [currentChatId]);

  const createNewChat = async () => {
    console.log("CREATE CHAT CLICKED"); // Debugging

    const newChat = await createChat();

    console.log("NEW CHAT RESPONSE:", newChat); // Debugging

    setChats((prev) => [newChat, ...prev]);
    setCurrentChatId(newChat._id);
    setMessages([]);
  };

  const handleDeleteChat = async (chatId) => {
    await deleteChat(chatId);

    const updatedChats = chats.filter(chat => chat._id !== chatId);

    setChats(updatedChats);

    if (currentChatId === chatId) {
      if (updatedChats.length > 0) {
        setCurrentChatId(updatedChats[0]._id);
      } else {
        setCurrentChatId(null);
        setMessages([]);
      }
    }
  };

  // console.log(currentChatId) //<- debugging the unable to focus issue for textarea

  return (
    <div className="app-container">
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        setCurrentChatId={setCurrentChatId}
        createNewChat={createNewChat}
        handleDeleteChat={handleDeleteChat}
      />

      <ChatPanel
        messages={messages}
        setMessages={setMessages}
        currentChatId={currentChatId}
        setChats={setChats}
      />

      {/* <Companion reply={aiReply} /> */}
    </div>
  );
}

export default App;