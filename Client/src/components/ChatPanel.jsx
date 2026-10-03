import { useState, useRef, useEffect } from "react";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { API_URL } from "../api/config";
import { sendChatMessage, editMessage } from "../api/chatApi";
import "../ChatPanel.css"

function ChatPanel({messages, setMessages, currentChatId, setChats}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (loading) return;
    if (!input.trim()) return;

    const userMessage = {
      role: "user",
      content: input
    };
    
    setInput("");

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    
    setLoading(true);

    try {
      const data = await sendChatMessage(
        currentChatId,
        updatedMessages
      );
      
      // Replace old title with new one
      if (data.chat) {
        setChats((prev) => {
          const exists = prev.some(
            (chat) => chat._id === data.chat._id
          );

          if (exists) {
            return prev.map((chat) => 
              chat._id === data.chat._id
              ? data.chat
              : chat
            );
          }

          return [data.chat, ...prev]
        });

        // setCurrentChatId(data.chat._id)
      }
      
      // console.log("Chat Update:",data.chat) //<- Debugging for auto update title 

      const aiMessage = {
        role: "assistant",
        content: data.reply
      };

      setMessages((prev) => [...prev, aiMessage]);

    }
    finally {
      setLoading(false)
    }
  };

  const handleEditMessage = async (messageIndex, newContent) => {
    console.log("🔥 HANDLE EDIT MESSAGE IS ALIVE"); // DEBUGGING!!!
    
    if (loading) return;

    setLoading(true)

    console.log("EDIT FUNCTION CALLED:", messageIndex, newContent); // Debugging

    try {
      const data = await editMessage(
        currentChatId,
        messageIndex,
        newContent
      );
      console.log("EDIT RESPONSE:", data); // Debugging

      if (data.chat) {
        setMessages(data.chat.messages);

        setChats((prev) => 
          prev.map((chat) =>
            chat._id === data.chat._id ? data.chat : chat)
        ) 
      };
    }
    finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      if (loading) return;

      handleSendMessage();
    }
  };

  return (
    <div className="widget">
      <div className="title">
        <img
          src="../public/chibi_avatar.png"
          alt='avatar'
        />

        <div className="header">Lily</div>
      </div>

      <ChatMessages
        messages={messages}
        loading={loading}
        chatEndRef={chatEndRef}
        onEditMessage={handleEditMessage}
      />

      <ChatInput
        input={input}
        setInput={setInput}
        onSend={handleSendMessage}
        loading={loading}
        inputRef={inputRef}
        handleKeyDown={handleKeyDown}
        setChats={setChats}
        // setCurrentChatId={setCurrentChatId}
      />
    </div>
  );
}

export default ChatPanel;