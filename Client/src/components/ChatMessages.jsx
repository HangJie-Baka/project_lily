import TypingIndicator from "./TypingIndicator";
import {useState} from 'react';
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
      {messages.map((msg, index) => (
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
              {msg.content}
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
      ))}

      {loading && <TypingIndicator />}

      <div ref={chatEndRef} />
    </div>
  );
}

export default ChatMessages;