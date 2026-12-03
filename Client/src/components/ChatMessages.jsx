import TypingIndicator from "./TypingIndicator";
import { useState } from 'react';
import { splitIntoChunks } from "../voice/voicePlayer";
import "../ChatMessages.css"

function ChatMessages({ 
  messages, 
  loading, 
  chatEndRef, 
  onEditMessage 
}) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [editContent, setEditContent] = useState(""); 

  return (
    <div className="chat-box">
      {messages.map((msg, index) => {
        const isRevealing = typeof msg.revealed === "number";
        const chunks = isRevealing ? splitIntoChunks(msg.content) : [];

        // Nothing has been spoken yet - show the thinking dots, not an empty bubble
        if (isRevealing && msg.revealed === 0) {
          return <TypingIndicator key={index} />;
        }

        const stillSpeaking = isRevealing && msg.revealed < chunks.length;

        return (
          <div 
            key={index} 
            className={`message ${msg.role}`}
          >

            {editingIndex === index ? (
              <div className="edit-area">
                <textarea
                  className="edit-textarea"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />

                <div className="edit-action">
                  <button className="cancel-btn"
                    onClick={() => {
                      setEditingIndex(null);
                      setEditContent('');
                    }}
                  >
                    ❌
                  </button>

                  <button className="save-btn"
                    onClick={() => {
                      onEditMessage(index, editContent);
                      setEditingIndex(null);
                      setEditContent('');
                    }}
                    disabled={loading || !editContent.trim()}
                  >
                    ✔️
                  </button>
                </div>

              </div>
            ) : (
              <div className="bubble">
                {stillSpeaking
                  ? chunks.slice(0, msg.revealed).map((chunk, chunkIndex) => (
                      <span key={chunkIndex} className="speech-chunk">
                        {chunk}{" "}
                      </span>
                    ))
                  : msg.content}
              </div>
            ) }

            {/* Edit button that only visible for user message */}
            {msg.role === 'user' && (
              <button
                className="editMsgBtn"
                onClick={() => {
                  setEditingIndex(index);
                  setEditContent(msg.content);
                }}
                disabled={loading}
              >
                ✏️
              </button>
            )}
          </div>
        );
      })}

      {loading && <TypingIndicator />}

      <div ref={chatEndRef} />
    </div>
  );
}

export default ChatMessages;