import { useState, useEffect } from "react";
import ChatPanel from "./components/ChatPanel"
import Sidebar from "./components/Sidebar";
import { API_URL } from "./api/config";
import { getAllChats, getChatById, createChat, deleteChat } from "./api/chatApi";
import "./App.css"
import Companion from "./companion/companion";
import {getIdentity, selectUser, createUser} from "./api/identityApi";

function App() {
  const [chats, setChats] = useState([]);
  const [ currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  
  const [identity, setIdentity] = useState({
    activeUserId: null,
    acitveUser: null,
    users: []
  });

  // Identify pet mode
  const isPetMode = new URLSearchParams(window.location.search).get('mode') === 'pet';

  // Handle reply in electron
  const aiReply = [...messages]
  .reverse()
  .find((message) => message.role === "assistant")?.content
  || "Hello~!";

  useEffect(() => {
    const fetchChats = async () => {
      const data = await getAllChats();
      setChats(data); 

      if (data.length > 0) {
        setCurrentChatId(data[0]._id);
      }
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

  const handleSwitchUser = async (userId) => {
    const data = await selectUser(userId);

    setIdentity(data);
    setChats([]);
    setCurrentChatId(null);
    setMessages([]);

    await loadChats();
  };

  const handleAddUser = async (displayName) => {
    const result = await createUser(displayName);

    await handleSwitchUser(result.user.userId);
  };

  // console.log(currentChatId) //<- debugging the unable to focus issue for textarea

  // Decide which view to return
  // Pet mode / electron view
  if (isPetMode) {
    return <Companion reply={aiReply} />
  }

  // Webside view
  return (
    <div className="app-container">
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        setCurrentChatId={setCurrentChatId}
        createNewChat={createNewChat}
        handleDeleteChat={handleDeleteChat}
        identity={identity}
        onSwitchUser={handleSwitchUser}
        onAddUser={handleAddUser}
      />

      <ChatPanel
        key={identity.activeUserId || "anonymous"}
        messages={messages}
        setMessages={setMessages}
        currentChatId={currentChatId}
        setChats={setChats}
      />
    </div>
  );
}

export default App;