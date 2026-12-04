import "../ChatInput.css"

import {useEffect, useRef, useState} from "react";
import { createRecorder } from "../voice/recorder";
import { transcribeAudio } from "../api/sttApi";

function ChatInput({
  input,
  setInput,
  onSend,
  loading,
  inputRef,
  handleKeyDown
}) {
  const [voiceState, setVoiceState] = useState("idle");
  const [voiceError, setVoiceError] = useState("");

  const recorderRef = useRef(null);

  useEffect(() => {
    return () => recorderRef.current?.cancel();
  }, []);

  const handleMic = async () => {
    if (voiceState === "transcribing") return;

    if (voiceState === "recording") {
      setVoiceState("transcribing");

      try {
        const audio = await recorderRef.current.stop();

        recorderRef.current = null;

        const text = await transcribeAudio(audio);

        if (text) {
          if (loading) {
            setInput((previous) => previous ? `${previous} ${text}`: text);
          } else {
            const outgoing = input.trim()? `${input.trim()} ${text}`: text;

            onSend(outgoing);
          }

          inputRef.current?.focus();
        }
      } catch (error) {
        console.error("Voice input error:", error.message);
        setVoiceError(error.message);
        setTimeout(() => setVoiceError(""), 4000);
      } finally {
        setVoiceState("idle");
      }

      return;
    }

    try {
      setVoiceError("");
      recorderRef.current = createRecorder();
      await recorderRef.current.start();
      setVoiceState("recording");
    } catch (error) {
      console.error("Microphone error:", error.message);
      recorderRef.current = null;
      setVoiceError("Microphone unavailable");
      setVoiceState("idle");
    }
  };

  const micLabel = voiceState === "recording"
    ? "Stop and transcribe"
    : voiceState === "transcribing"
      ? "Transcribing..."
      : "Speak to Lily";

  return (
    <div className="input-area">
      <textarea
        ref={inputRef}
        value={input} 
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask Lily..."
      />

      <button
        className={`mic-btn ${voiceState === "recording" ? "recording" : ""}`}
        onClick={handleMic}
        disabled={voiceState === "transcribing"}
        title = {micLabel}
        aria-label={micLabel}
      >
        {voiceState === "recording"? "■" : voiceState === "transcribing" ? "..." : "🎤"}
      </button>

      <button onClick={onSend} disabled={loading}>
        →
      </button>

      {voiceError && <div className="voice-error">{voiceError}</div>}
    </div>
  );
}

export default ChatInput