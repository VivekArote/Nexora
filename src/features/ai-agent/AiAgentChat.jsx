import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  sendMessageToAgent,
  fetchChatSessionMessages,
  setSessionId,
} from "./aiAgentSlice";
import ChatMessage from "./ChatMessage";
import { Plus, Send, Paperclip, Bot } from "lucide-react";
import { useParams } from "react-router-dom";

const SUPPORTED_EXTENSIONS = ["pdf", "doc", "docx"];

const AiAgentChat = () => {
  const dispatch = useDispatch();
  const { chatId } = useParams();
  const { messages, isLoading, sessionId } = useSelector((state) => state.aiAgent);
  const [userInput, setUserInput] = useState("");
  const [attachedFiles, setAttachedFiles] = useState([]);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (chatId && chatId !== sessionId) {
      dispatch(setSessionId(chatId));
      dispatch(fetchChatSessionMessages(chatId));
      return;
    }

    if (!chatId && sessionId) {
      dispatch(fetchChatSessionMessages(sessionId));
    }
  }, [chatId, sessionId, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addFiles = (files) => {
    const accepted = Array.from(files || []).filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      return extension && SUPPORTED_EXTENSIONS.includes(extension);
    });

    if (accepted.length === 0) return;

    setAttachedFiles((current) => {
      const existingNames = new Set(current.map((file) => file.name));
      const merged = [...current];
      accepted.forEach((file) => {
        if (!existingNames.has(file.name)) {
          merged.push(file);
        }
      });
      return merged;
    });
  };

  const handleFileInputChange = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event) => {
    event.preventDefault();
    addFiles(event.dataTransfer.files);
  };

  const handleSend = (event) => {
    event.preventDefault();
    const trimmedInput = userInput.trim();
    if (!trimmedInput && attachedFiles.length === 0) return;

    const attachmentSummary = attachedFiles.length
      ? `\n\nAttached files: ${attachedFiles.map((file) => file.name).join(", ")}`
      : "";

    dispatch(
      sendMessageToAgent({
        userInput: `${trimmedInput}${attachmentSummary}`.trim(),
        sessionId,
      }),
    );

    setUserInput("");
    setAttachedFiles([]);
  };

  const canSend = userInput.trim().length > 0 || attachedFiles.length > 0;

  return (
    <div className="flex h-screen w-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3 sm:px-6">
        <h1 className="text-lg font-semibold text-slate-900">AI Assistant</h1>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <Bot size={24} className="text-slate-600" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">Start a conversation</h2>
              <p className="mt-2 text-sm text-slate-500">Upload files and ask questions</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((message, index) => (
              <ChatMessage key={message.id || message.timestamp || index} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-lg bg-slate-100 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" />
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.1s" }} />
                      <div className="h-2 w-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0.2s" }} />
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
        <form onSubmit={handleSend} className="mx-auto max-w-4xl">
          {attachedFiles.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {attachedFiles.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs text-slate-700"
                >
                  <Paperclip size={12} />
                  {file.name}
                  <button
                    type="button"
                    onClick={() => setAttachedFiles((current) => current.filter((item) => item.name !== file.name))}
                    className="ml-1 text-slate-500 hover:text-slate-700"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-white p-2 focus-within:border-slate-400 focus-within:ring-2 focus-within:ring-slate-100">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg hover:bg-slate-100 text-slate-600 transition"
              title="Upload file"
            >
              <Plus size={20} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              multiple
              className="hidden"
              onChange={handleFileInputChange}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
            />
            <textarea
              value={userInput}
              onChange={(event) => setUserInput(event.target.value)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              placeholder="Message AI Assistant..."
              className="flex-1 resize-none border-0 bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 max-h-32"
              rows={1}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend(event);
                }
              }}
            />
            <button
              type="submit"
              disabled={!canSend || isLoading}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">Press Enter to send, Shift+Enter for new line</p>
        </form>
      </div>
    </div>
  );
};

export default AiAgentChat;
