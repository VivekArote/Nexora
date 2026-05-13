import React from "react";
import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

const ChatMessage = ({ message, className = "" }) => {
	const isUser = message.role === "user";
	const timestamp = message.timestamp
		? new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
		: "";
	const content =
		typeof message.content === "string"
			? message.content
			: message.content?.explanation || message.content?.answer || "";

	return (
		<div className={`flex mb-4 ${isUser ? "justify-end" : "justify-start"}`}>
			{!isUser && (
				<div className="flex-shrink-0 mr-2 mt-1">
					<div className="w-7 h-7 bg-slate-200 rounded-full flex items-center justify-center">
						<Bot size={14} className="text-slate-600" />
					</div>
				</div>
			)}

			<div className={`max-w-2xl ${isUser ? "order-2 ml-2" : ""}`}>
				<div
					className={`px-4 py-2 rounded-lg text-sm ${
						isUser
							? "bg-slate-900 text-white"
							: "bg-slate-100 text-slate-900"
					} ${className}`}
				>
					<div className="leading-relaxed">
						<ReactMarkdown
							remarkPlugins={[remarkGfm]}
							rehypePlugins={[rehypeRaw, rehypeSanitize]}
							components={{
								h1: ({ node, ...props }) => <h1 className="text-base font-semibold mb-1" {...props} />,
								h2: ({ node, ...props }) => <h2 className="text-sm font-semibold mb-1" {...props} />,
								h3: ({ node, ...props }) => <h3 className="text-sm font-semibold mt-1 mb-0.5" {...props} />,
								p: ({ node, ...props }) => <p className="mb-1" {...props} />,
								ul: ({ node, ...props }) => <ul className="list-disc pl-4 mb-1" {...props} />,
								ol: ({ node, ...props }) => <ol className="list-decimal pl-4 mb-1" {...props} />,
								li: ({ node, ...props }) => <li className="mb-0.5" {...props} />,
								strong: ({ node, ...props }) => <strong className="font-semibold" {...props} />,
								em: ({ node, ...props }) => <em className="italic" {...props} />,
								code: ({ node, inline, ...props }) =>
									inline ? (
										<code className="px-1 py-0.5 rounded bg-slate-200 text-slate-800 text-[0.9em] font-mono" {...props} />
									) : (
										<code className="block overflow-x-auto rounded bg-slate-800 text-slate-100 p-2 text-xs font-mono my-1" {...props} />
									),
								table: ({ node, ...props }) => (
									<div className="overflow-x-auto w-full my-1">
										<table className="text-xs border border-slate-300" {...props} />
									</div>
								),
								thead: ({ node, ...props }) => <thead className="bg-slate-200" {...props} />,
								th: ({ node, ...props }) => <th className="px-2 py-1 text-left font-semibold" {...props} />,
								td: ({ node, ...props }) => <td className="px-2 py-1" {...props} />,
								a: ({ node, ...props }) => <a className="text-blue-600 hover:underline" {...props} />,
							}}
						>
							{content}
						</ReactMarkdown>
					</div>
				</div>
			</div>

			{isUser && (
				<div className="flex-shrink-0 ml-2 mt-1">
					<div className="w-7 h-7 bg-slate-900 rounded-full flex items-center justify-center">
						<User size={14} className="text-white" />
					</div>
				</div>
			)}
		</div>
	);
};

export default ChatMessage;
