import "../ChatInput.css"

function ChatInput({
  input,
  setInput,
  onSend,
  loading,
  inputRef,
  handleKeyDown
}) {
  return (
    <div className="input-area">
      <textarea
        ref={inputRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask Lily..."
      />

      <button onClick={onSend} disabled={loading}>
        →
      </button>
    </div>
  );
}

export default ChatInput;