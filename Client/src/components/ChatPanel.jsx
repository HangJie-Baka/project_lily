import { useState, useRef, useEffect } from "react";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { API_URL } from "../api/config";
import { sendChatMessage, editMessage } from "../api/chatApi";
// import {requestSpeech} from "../api/ttsApi";
import { createVoicePlayer } from "../voice/voicePlayer";
import "../ChatPanel.css";

function ChatPanel({messages, setMessages, currentChatId, setChats}) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);
  // const audioRef = useRef(null);
  // const speechUrlRef = useRef(null);
  const playerRef = useRef(null);
  const inputRef = useRef(null);

  // const stopSpeech = () => {
  //   const audio = audioRef.current;

  //   if (audio) {
  //     audio.pause();
  //     audio.currentTime = 0;
  //     audioRef.current = null;
  //   }

  //   if (speechUrlRef.current) {
  //     URL.revokeObjectURL(speechUrlRef.current);
  //     speechUrlRef.current= null;
  //   }
  // };

  // const speak = async (text) => {
  //   if (!text?.trim()) return;

  //   stopSpeech();

  //   try {
  //     const blob = await requestSpeech(text);
  //     const url = URL.createObjectURL(blob);

  //     speechUrlRef.current = url;

  //     const audio = new Audio(url);

  //     audioRef.current = audio;

  //     audio.onended = () => {
  //       if (speechUrlRef.current === url) {
  //         URL.revokeObjectURL(url);
  //         speechUrlRef.current = null;
  //         audioRef.current = null;
  //       }
  //     };

  //     await audio.play();
  //   }
  //   catch (error) {
  //     // Browser autoplay block: retry on the next click
  //     if (error.name === "NotAllowedError" && audioRef.current) {
  //       const resume = () => {
  //         audioRef.current?.play().catch(() => {});
  //       };

  //       window.addEventListener("pointerdown", resume, { once: true });
  //     }
  //     else {
  //       console.error("Lily voice error:", error.message);
  //     }
  //   }
  // };

  // useEffect(() => {
  //   return () => stopSpeech();
  // }, []);

  // useEffect(() => {
  //   stopSpeech();
  // }, [currentChatId]);

  const getPlayer = () => {
    if (!playerRef.current) {
      playerRef.current = createVoicePlayer();
    }

    return playerRef.current;
  };

  const finishReveal = () => {
    setMessages((prev) => 
      prev.map((message) => 
        typeof message.revealed === "number"
          ? {...message, revealed: undefined}
          : message
        )
      );
    };

  useEffect(() => {
    return () => playerRef.current?.stop();
  }, []);

  const previousChatRef = useRef(currentChatId);

  useEffect(() => {
    if (previousChatRef.current === currentChatId) return;

    previousChatRef.current = currentChatId;

    finishReveal();
    playerRef.current?.stop();
  }, [currentChatId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (text) => {
    if (loading) return;
    
    // button clicks pass an event; voice sends pass a string
    const content = typeof text === "string" ? text.trim() : input.trim();

    if (!content) return;

    // stopSpeech();
    finishReveal();
    playerRef.current?.stop();

    const userMessage = {
      role: "user",
      content
    };
    
    setInput("");

    const updatedMessages = [...messages, userMessage];
    const aiIndex = updatedMessages.length;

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
        content: data.reply,
        revealed: 0
      };

      setMessages((prev) => [...prev, aiMessage]);

      // Reveal the text as she speaks
      getPlayer().speak(data.reply, {
        onChunkStart: (chunkIndex) => {
          setMessages((prev) =>
            prev.map((message, index) =>
              index === aiIndex
                ? { ...message, revealed: chunkIndex + 1 }
                : message
            )
          );
        }
      }).catch((error) => {
        console.error("Lily voice error:", error.message);

        setMessages((prev) =>
          prev.map((message, index) =>
            index === aiIndex
              ? { ...message, revealed: undefined }
              : message
          )
        );
      });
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