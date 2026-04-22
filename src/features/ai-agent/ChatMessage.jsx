import React from "react";
import { MessageCircle, ExternalLink, Users, Calendar, DollarSign } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

// Try to extract a JSON array of leads from the message
function extractLeadsJson(text) {
	try {
		const match = text.match(/(\[\s*{[\s\S]*?}\s*\])/);
		if (match) {
			const arr = JSON.parse(match[1]);
			if (Array.isArray(arr) && arr.length > 0 && typeof arr[0] === "object") {
				return arr;
			}
		}
	} catch (e) {}
	return null;
}

// Extract query results from the new response format
function extractQueryResults(content) {
	try {
		// Check if content is already an object
		if (typeof content === "object" && content.type === "query_results") {
			return content;
		}

		// Try to parse as JSON if it's a string
		if (typeof content === "string") {
			const parsed = JSON.parse(content);
			if (parsed.type === "query_results") {
				return parsed;
			}
		}
	} catch (e) {
		// If parsing fails, return null
	}
	return null;
}

// Fallback: Try to extract leads from a bulleted list
function parseLeadsFromText(text) {
	const leadRegex = /\* Lead \d+: ([^*]+)\*/g;
	let match;
	const leads = [];
	while ((match = leadRegex.exec(text))) {
		const details = match[1].split(",").map((s) => s.trim());
		leads.push(details);
	}
	return leads.length > 0 ? leads : null;
}

// Format lead data for display
function formatLeadData(lead) {
	return {
		name: `${lead.firstName || ""} ${lead.lastName || ""}`.trim(),
		email: lead.email || "N/A",
		phone: lead.info?.mobile || "N/A",
		location:
			`${lead.info?.city || ""}, ${lead.info?.state || ""}, ${lead.info?.country || ""}`
				.replace(/^,\s*/, "")
				.replace(/,\s*$/, "") || "N/A",
		source: lead.info?.source || "N/A",
		leadValue: lead.leadValue || 0,
		leadWeight: lead.leadWeight || "N/A",
		status: lead.status || "N/A",
		createdAt: lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : "N/A",
	};
}

const ChatMessage = ({ message, className = "" }) => {
	console.log("ChatMessage:", message);

	const isUser = message.role === "user";
	const timestamp = message.timestamp
		? new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
		: "";

	let queryResults = null;
	let leadsJson = null;
	let leadsBullets = null;
	console.log("message", message);
	let content = typeof message.content === "string" ? message.content : "";
	// If content is an object with explanation, use that
	if (
		!isUser &&
		typeof message.content === "object" &&
		message.content &&
		message.content.explanation
	) {
		content = message.content.explanation;
	}

	if (!isUser) {
		// First check for query results format
		queryResults = extractQueryResults(message.content);
		console.log("queryresult", queryResults);

		if (queryResults) {
			content = queryResults.explanation || "";
		} else if (typeof message.content === "string") {
			content = message.content;
		}
	}

	return (
		<div className={`flex mb-4 animate-fadeInUp ${isUser ? "justify-end" : "justify-start"}`}>
			{!isUser && (
				<div className="flex-shrink-0 mr-3 mt-1">
					<div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
						<MessageCircle size={16} className="text-white" />
					</div>
				</div>
			)}

			<div className="max-w-xs lg:max-w-2xl">
				<div
					className={`px-4 py-3 rounded-2xl ${
						isUser
							? "bg-blue-600 text-white rounded-br-lg"
							: message.isError
							? "bg-red-50 border border-red-200 text-red-700 rounded-bl-lg"
							: "bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-lg"
					} ${className}`}
				>
					<div className="text-sm leading-relaxed prose prose-sm max-w-none">
						<ReactMarkdown
							remarkPlugins={[remarkGfm]}
							rehypePlugins={[rehypeRaw, rehypeSanitize]}
							components={{
								h1: ({ node, ...props }) => null,
								h2: ({ node, ...props }) => null,
								h3: ({ node, ...props }) => (
									<h3 className="text-sm font-semibold mt-2 mb-1" {...props} />
								),
								p: ({ node, ...props }) => (
									<p className="mb-2 whitespace-pre-line" {...props} />
								),
								ul: ({ node, ...props }) => (
									<ul className="list-disc pl-5 mb-2" {...props} />
								),
								ol: ({ node, ...props }) => (
									<ol className="list-decimal pl-5 mb-2" {...props} />
								),
								strong: ({ node, ...props }) => (
									<strong className="font-bold" {...props} />
								),
								em: ({ node, ...props }) => <em className="italic" {...props} />,
								table: ({ node, ...props }) => (
									<div className="overflow-x-auto w-full max-w-full my-2">
										<table
											className="min-w-full text-xs border border-gray-300 rounded-lg"
											{...props}
										/>
									</div>
								),
								thead: ({ node, ...props }) => (
									<thead className="bg-gray-100" {...props} />
								),
								th: ({ node, ...props }) => (
									<th
										className="px-3 py-2 text-left font-semibold text-gray-700"
										{...props}
									/>
								),
								td: ({ node, ...props }) => (
									<td className="px-3 py-2 text-gray-700" {...props} />
								),
							}}
						>
							{content}
						</ReactMarkdown>
					</div>
				</div>
				<p className="text-xs text-slate-400 mt-1 text-right">{timestamp}</p>
			</div>
		</div>
	);
};

export default ChatMessage;
