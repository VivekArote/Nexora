import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { sendMessageToAgent, clearChat } from "./aiAgentSlice";
import ChatMessage from "./ChatMessage";
import { Plus, Send, Paperclip, Bot, Trash2 } from "lucide-react";

const SUPPORTED_EXTENSIONS = ["pdf"];

const AiAgentChat = () => {
  const dispatch = useDispatch();
  const { messages, isLoading } = useSelector((state) => state.aiAgent);
  const [userInput, setUserInput] = useState("");
  const [attachedFiles, setAttachedFiles] = useState([]);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addFiles = (files) => {
    const accepted = Array.from(files || []).filter((file) => {
      const ext = file.name.split(".").pop()?.toLowerCase();
      return ext && SUPPORTED_EXTENSIONS.includes(ext);
    });
    if (accepted.length === 0) return;
    setAttachedFiles((current) => {
      const existingNames = new Set(current.map((f) => f.name));
      return [...current, ...accepted.filter((f) => !existingNames.has(f.name))];
    });
  };

  const handleFileInputChange = (e) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = userInput.trim();
    if (!trimmed && attachedFiles.length === 0) return;

    const fileNote = attachedFiles.length
      ? `\n\n[Attached: ${attachedFiles.map((f) => f.name).join(", ")}]`
      : "";

    dispatch(
      sendMessageToAgent({
        userInput: `${trimmed}${fileNote}`.trim(),
        files: attachedFiles,
      })
    );

    setUserInput("");
    setAttachedFiles([]);
  };

  const canSend = (userInput.trim().length > 0 || attachedFiles.length > 0) && !isLoading;

  return (
    <div className="flex h-screen w-full flex-col bg-white">
      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3 sm:px-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">AI Assistant</h1>
        {messages.length > 0 && (
          <button
            onClick={() => dispatch(clearChat())}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 transition"
            title="Clear chat"
          >
            <Trash2 size={14} />
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <Bot size={24} className="text-slate-600" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">Start a conversation</h2>
              <p className="mt-2 text-sm text-slate-500">
                Upload a PDF and ask questions about it
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((message, index) => (
              <ChatMessage key={message.timestamp || index} message={message} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-lg bg-slate-100 px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 0.1, 0.2].map((delay, i) => (
                      <div
                        key={i}
                        className="h-2 w-2 rounded-full bg-slate-400 animate-bounce"
                        style={{ animationDelay: `${delay}s` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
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
                    onClick={() =>
                      setAttachedFiles((current) =>
                        current.filter((f) => f.name !== file.name)
                      )
                    }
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
              title="Upload PDF"
            >
              <Plus size={20} />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              multiple
              className="hidden"
              onChange={handleFileInputChange}
            />
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              placeholder="Ask a question about your documents..."
              className="flex-1 resize-none border-0 bg-transparent py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 max-h-32"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e);
                }
              }}
            />
            <button
              type="submit"
              disabled={!canSend}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Upload a PDF first, then ask questions. Press Enter to send.
          </p>
        </form>
      </div>
    </div>
  );
};

export default AiAgentChat;
