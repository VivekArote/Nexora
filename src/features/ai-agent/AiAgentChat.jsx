import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  sendMessageToAgent, 
  fetchChatSessionMessages, 
  addMessage, 
  createChatSession,
  getAllChatSessions,
  deleteChatSession,
  setActiveSession
} from './aiAgentSlice';
import ChatMessage from './ChatMessage';
import { MessageCircle, Send, Mic, MoreVertical, AlertCircle, Plus, Trash2, Clock, ChevronLeft, ChevronRight, History, ChevronDown } from 'lucide-react';
import { Modal } from 'antd';
import CreateLead from '../../pages/lead/form/CreateLead';
import CreateCall from '../../pages/call/form/CreateCall';
import CreateMeeting from '../../pages/meeting/form/CreateMeeting';
import CreateTask from '../../pages/task/form/CreateTask';
import { useNavigate, useParams } from 'react-router-dom';

const CRM_QUICK_ACTIONS = [
  { id: 1, text: "Show my leads", icon: MessageCircle },
  { id: 4, text: "Follow-up tasks", icon: MessageCircle },
];

const TypingIndicator = () => {
  return (
    <div className="flex items-center mb-4 ml-12">
      <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-bl-lg px-4 py-3">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
          <div
            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

const QuickActionButton = ({ action, onPress }) => {
  const IconComponent = action.icon;

  return (
    <button
      className="flex items-center bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 mb-2 transition-colors duration-200 w-full text-left"
      onClick={() => onPress(action.text)}
    >
      <IconComponent size={18} className="text-blue-600 mr-3" />
      <span className="text-sm font-medium text-slate-700">{action.text}</span>
    </button>
  );
};

const ErrorMessage = ({ message }) => {
  return (
    <div className="flex items-center mb-4 ml-12">
      <div className="bg-red-50 border border-red-200 rounded-2xl rounded-bl-lg px-4 py-3">
        <div className="flex items-center space-x-2">
          <AlertCircle size={16} className="text-red-500" />
          <span className="text-sm text-red-700">{message}</span>
        </div>
      </div>
    </div>
  );
};

const getErrorMessage = (error) => {
  if (typeof error === 'string') {
    // Map common error messages to user-friendly ones
    const errorMap = {
      'Network Error': 'I\'m having trouble connecting to the server. Could you please check your internet connection and try again?',
      'Request failed with status code 401': 'I notice your session has expired. Could you please log in again so we can continue our conversation?',
      'Request failed with status code 403': 'I\'m sorry, but I don\'t have permission to perform that action. Please check your access rights.',
      'Request failed with status code 404': 'I couldn\'t find what you\'re looking for. Could you please rephrase your request?',
      'Request failed with status code 500': 'I\'m experiencing some technical difficulties. Could you please try again in a moment?',
    };
    return errorMap[error] || 'I encountered an unexpected issue. Could you please try again?';
  }
  return 'I encountered an unexpected issue. Could you please try again?';
};

const SessionList = ({
	sessions,
	activeSession,
	onSelectSession,
	onDeleteSession,
	isOpen,
	onClose,
}) => {
	if (!isOpen) return null;

	return (
		<div className="w-80 border-r border-slate-200 bg-white shadow-sm flex flex-col h-full">
			<div className="flex-shrink-0 p-4 border-b border-slate-100">
				<div className="flex items-center justify-between">
					<div className="flex items-center">
						<History size={18} className="text-slate-600 mr-2" />
						<h2 className="text-base font-semibold text-slate-800">Chat History</h2>
					</div>
					<div className="flex items-center space-x-1">
						<button
							onClick={() => onSelectSession(null)}
							className="p-2 hover:bg-slate-100 rounded-lg transition-colors group"
							title="New Chat"
						>
							<Plus size={16} className="text-slate-500 group-hover:text-slate-700" />
						</button>
						<button
							onClick={onClose}
							className="p-2 hover:bg-slate-100 rounded-lg transition-colors group"
							title="Close History"
						>
							<ChevronLeft
								size={16}
								className="text-slate-500 group-hover:text-slate-700"
							/>
						</button>
					</div>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto p-3">
				{sessions.length === 0 ? (
					<div className="flex flex-col items-center justify-center h-32 text-slate-400">
						<MessageCircle size={24} className="mb-2 opacity-50" />
						<p className="text-sm">No chat history yet</p>
					</div>
				) : (
					<div className="space-y-1">
						{sessions.map((session) => (
							<div
								key={session.id}
								className={`group relative p-3 rounded-xl cursor-pointer transition-all duration-200 ${
									activeSession?.id === session.id
										? "bg-blue-50 border border-blue-200 shadow-sm"
										: "hover:bg-slate-50 border border-transparent hover:border-slate-200"
								}`}
							>
								<div className="flex items-start justify-between">
									<div
										className="flex-1 min-w-0 pr-2"
										onClick={() => onSelectSession(session)}
									>
										<div className="flex items-center mb-2">
											<div
												className={`w-2 h-2 rounded-full mr-2 ${
													activeSession?.id === session.id
														? "bg-blue-500"
														: "bg-slate-300"
												}`}
											/>
											<p className="text-sm font-medium text-slate-800 truncate leading-tight">
												{session.messages[0]?.content?.substring(0, 40) ||
													"New Chat"}
												{session.messages[0]?.content?.length > 40 && "..."}
											</p>
										</div>
										<div className="flex items-center justify-between">
											<div className="flex items-center">
												<Clock
													size={12}
													className="text-slate-400 mr-1.5"
												/>
												<span className="text-xs text-slate-500 font-medium">
													{new Date(session.createdAt).toLocaleDateString(
														"en-US",
														{
															month: "short",
															day: "numeric",
															hour: "2-digit",
															minute: "2-digit",
														},
													)}
												</span>
											</div>
											<span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
												{session.messages.length} msgs
											</span>
										</div>
									</div>
									<button
										onClick={(e) => {
											e.stopPropagation();
											onDeleteSession(session.id);
										}}
										className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200 ml-1"
										title="Delete Chat"
									>
										<Trash2 size={12} />
									</button>
								</div>
							</div>
						))}
					</div>
				)}
			</div>

			<div className="flex-shrink-0 p-3 border-t border-slate-100 bg-slate-50">
				<div className="text-xs text-slate-500 text-center">
					{sessions.length} chat{sessions.length !== 1 ? "s" : ""} saved
				</div>
			</div>
		</div>
	);
};

const AiAgentChat = () => {
  const [userInput, setUserInput] = useState('');
  const [isSessionListOpen, setIsSessionListOpen] = useState(false);
  const dispatch = useDispatch();
  const { messages, isLoading, sessionId, error, sessions, activeSession } = useSelector(state => state.aiAgent);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [showCreateDropdown, setShowCreateDropdown] = useState(false);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showCallModal, setShowCallModal] = useState(false);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const createDropdownRef = useRef(null);
  const { chatId } = useParams();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load all sessions on component mount
  useEffect(() => {
    dispatch(getAllChatSessions());
  }, [dispatch]);

  // Initialize chat session if none exists
//   useEffect(() => {
//     if (!sessionId && !activeSession) {
//       dispatch(createChatSession());
//     }
//   }, [sessionId, activeSession, dispatch]);

  // Fetch messages when session changes
  useEffect(() => {
    if (sessionId) {
      dispatch(fetchChatSessionMessages(sessionId));
    }
  }, [sessionId, dispatch]);

  useEffect(() => {
    if (error) {
      const errorMessage = {
        role: 'assistant',
        content: getErrorMessage(error),
        timestamp: new Date().toISOString(),
        isError: true
      };
      dispatch(addMessage(errorMessage));
    }
  }, [error, dispatch]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (createDropdownRef.current && !createDropdownRef.current.contains(event.target)) {
        setShowCreateDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSendMessage = async (text = userInput) => {
    if (!text.trim()) return;

    if (!sessionId) {
      // Manually add the user's message to the chat
      dispatch(addMessage({
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      }));
      // Create new session first
      const result = await dispatch(createChatSession());
      if (result.error || !result.payload?.id) return;
      // Now send the message with the new sessionId
      await dispatch(sendMessageToAgent({ userInput: text, sessionId: result.payload.id }));
    } else {
      dispatch(sendMessageToAgent({ userInput: text, sessionId }));
    }

    setUserInput('');
    setShowQuickActions(false);
  };

  const handleNewChat = async () => {
    const result = await dispatch(createChatSession());
    if (result && result.payload && result.payload.id) {
      navigate(`/ai-agent/${result.payload.id}`);
    }
  };

  useEffect(() => {
    if (!isLoading) {
      if (sessions.length === 0) {
        // No sessions exist, create a new one
        handleNewChat();
      } else {
        // If chatId is present in URL and matches a session, set it as active
        if (chatId) {
          const session = sessions.find((sess) => sess.id === chatId);
          if (session) {
            dispatch(setActiveSession(session));
          } else {
            // If chatId is invalid, navigate to the most recent session
            navigate(`/ai-agent/${sessions[0].id}`);
          }
        } else {
          // No chatId in URL, navigate to the most recent session
          navigate(`/ai-agent/${sessions[0].id}`);
        }
      }
    }
  }, [isLoading, sessions, chatId]);

  useEffect(() => {
	console.log("activesession", activeSession);
	if (activeSession && activeSession.id) {
		navigate(`/ai-agent/${activeSession.id}`);
	}
  }, [activeSession]);

  const navigate = useNavigate();

  const handleSelectSession = (session) => {
	console.log("session:", session);
    if (session) {
    //   dispatch(setActiveSession(session));
	  navigate(`/ai-agent/${session.id}`);
    } else {
      handleNewChat();
    }
  };

  const handleDeleteSession = (sessionId) => {
    dispatch(deleteChatSession(sessionId));
  };

  const handleCreateOption = (type) => {
    setShowCreateDropdown(false);
    switch (type) {
      case 'lead':
        setShowLeadModal(true);
        break;
      case 'call':
        setShowCallModal(true);
        break;
      case 'meeting':
        setShowMeetingModal(true);
        break;
      case 'task':
        setShowTaskModal(true);
        break;
    }
  };

  const handleModalClose = (type) => {
    switch (type) {
      case 'lead':
        setShowLeadModal(false);
        break;
      case 'call':
        setShowCallModal(false);
        break;
      case 'meeting':
        setShowMeetingModal(false);
        break;
      case 'task':
        setShowTaskModal(false);
        break;
    }
  };

  const handleEntityCreated = (type, data) => {
    console.log('handleEntityCreated called', { type, data });
    handleModalClose(type);
    let message = '';
    console.log('handleEntityCreated data:', data); // Debug log
    switch (type) {
      case 'lead':
        if (!data.assignedToName) {
          alert('Please specify a user to assign the lead to.');
          return;
        }
        message = `Create a new lead with first name ${data.firstName}, last name ${data.lastName}, email ${data.email}, phone ${data.info?.mobile}, lead value ${data.leadValue}, lead weight ${data.leadWeight}, source ${data.info?.source}${data.typeOfBuyerName ? `, type of buyer ${data.typeOfBuyerName}` : ''}, assigned to ${data.assignedToName}`;
        break;
      case 'call':
        message = `Create a call titled "${data.title}" scheduled for ${new Date(data.dueDate).toLocaleString()}${data.desc ? `. Description: ${data.desc}` : ''}${data.leadName ? `. Lead: ${data.leadName}` : ''}${data.assignedToName ? `. Assigned to: ${data.assignedToName}` : ''}`;
        break;
      case 'meeting':
        message = `Create a meeting titled "${data.title}" scheduled for ${new Date(data.dueDate).toLocaleString()}${data.desc ? `. Description: ${data.desc}` : ''}${data.meetingLink ? `. Meeting link: ${data.meetingLink}` : ''}${data.platForm ? ` on ${data.platForm}` : ''}${data.meetingType ? `. Type: ${data.meetingType}` : ''}${data.leadName ? `. Lead: ${data.leadName}` : ''}${data.assignedToName ? `. Assigned to: ${data.assignedToName}` : ''}`;
        break;
      case 'task':
        message = `Create a task titled "${data.title}" due on ${new Date(data.dueDate).toLocaleDateString()}${data.desc ? `. Description: ${data.desc}` : ''}${data.taskStages ? `. Stage: ${data.taskStages}` : ''}${data.leadName ? `. Lead: ${data.leadName}` : (data.lead ? `. Lead: ${data.lead}` : '')}${data.assignedToName ? `. Assigned to: ${data.assignedToName}` : ''}`;
        break;
    }

    // Add the message to the chat and send to AI
    console.log('[AI_AGENT_CHAT] DISPATCH sendMessageToAgent', { userInput: message, sessionId: activeSession?.id });
    dispatch(sendMessageToAgent({
      userInput: message,
      sessionId: activeSession?.id,
    }));
  };

  const renderQuickActions = () => {
    if (!showQuickActions || messages.length > 1) return null;

    return (
      <div className="mb-6 ml-12">
        <p className="text-sm font-medium text-slate-500 mb-3">Quick actions</p>
        <div className="space-y-2">
          {CRM_QUICK_ACTIONS.map((action) => (
            <QuickActionButton key={action.id} action={action} onPress={handleSendMessage} />
          ))}
        </div>
      </div>
    );
  };

  return (
		<div className="flex h-screen bg-white" style={{ height: "calc(100vh - 144px)" }}>
			<SessionList
				sessions={sessions}
				activeSession={activeSession}
				onSelectSession={handleSelectSession}
				onDeleteSession={handleDeleteSession}
				isOpen={isSessionListOpen}
				onClose={() => setIsSessionListOpen(false)}
			/>
			<div className="flex-1 flex flex-col">
				<div className="flex-shrink-0 flex items-center justify-between p-4 border-b border-slate-200 bg-white">
					<div className="flex items-center">
						<div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mr-3">
							<MessageCircle size={20} className="text-white" />
						</div>
						<div>
							<h1 className="font-semibold text-slate-800">Nexora Assistant</h1>
							<p className="text-xs text-slate-500">Always ready to help</p>
						</div>
					</div>
					<div className="flex items-center space-x-2">
						<button
							onClick={handleNewChat}
							className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center space-x-1"
						>
							<Plus size={16} className="text-slate-500" />
							<span className="text-sm text-slate-600">New Chat</span>
						</button>
						<button
							onClick={() => setIsSessionListOpen(!isSessionListOpen)}
							className={`px-3 py-2 hover:bg-slate-100 rounded-lg transition-all duration-200 flex items-center space-x-2 ${
								isSessionListOpen
									? "bg-blue-50 text-blue-700 border border-blue-200"
									: "text-slate-600 hover:text-slate-800"
							}`}
						>
							<History size={16} />
							<span className="text-sm font-medium">History</span>
							{sessions.length > 0 && (
								<span className="text-xs bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
									{sessions.length}
								</span>
							)}
						</button>
					</div>
				</div>

				<div className="flex-1 overflow-y-auto">
					<div className="p-4">
						<div className="max-w-4xl mx-auto space-y-4">
							{messages.length === 0 ? (
								<div className="flex justify-center items-center h-64 text-gray-500">
									Start a conversation with your AI Agent!
								</div>
							) : (
								messages.map((msg, index) => (
									<ChatMessage
										key={index}
										message={msg}
										className={msg.isError ? "text-red-600" : ""}
									/>
								))
							)}
							{isLoading && <TypingIndicator />}
							{renderQuickActions()}
							<div ref={messagesEndRef} />
						</div>
					</div>
				</div>

				<div className="flex flex-col p-4 border-t border-slate-200">
					{/* Create button and dropdown */}
					<div className="relative mb-4" ref={createDropdownRef}>
						<button
							onClick={() => setShowCreateDropdown(!showCreateDropdown)}
							className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
						>
							<Plus size={16} />
							<span>Create</span>
							<ChevronDown size={16} className={`transform transition-transform ${showCreateDropdown ? 'rotate-180' : ''}`} />
						</button>

						{showCreateDropdown && (
							<div className="absolute bottom-full mb-2 w-48 rounded-lg bg-white shadow-lg border border-slate-200 py-1">
								<button
									onClick={() => handleCreateOption('lead')}
									className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
								>
									Lead
								</button>
								<button
									onClick={() => handleCreateOption('call')}
									className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
								>
									Call
								</button>
								<button
									onClick={() => handleCreateOption('meeting')}
									className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
								>
									Meeting
								</button>
								<button
									onClick={() => handleCreateOption('task')}
									className="w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
								>
									Task
								</button>
							</div>
						)}
					</div>

					{/* Message input */}
					<div className="flex items-end space-x-3">
						<div className="flex-1 relative">
							<div className="flex items-end bg-slate-50 border border-slate-200 rounded-full px-4 py-2 min-h-[44px]">
								<textarea
									ref={inputRef}
									value={userInput}
									onChange={(e) => setUserInput(e.target.value)}
									placeholder="Ask about leads, tasks..."
									className="flex-1 bg-transparent resize-none outline-none text-slate-800 placeholder-slate-400 max-h-24"
									rows="1"
									maxLength={500}
									onKeyDown={(e) => {
										if (e.key === "Enter" && !e.shiftKey) {
											e.preventDefault();
											handleSendMessage();
										}
									}}
								/>
								<button
									type="button"
									className="p-1 ml-2 hover:bg-slate-200 rounded-full transition-colors"
								>
									<Mic size={16} className="text-slate-500" />
								</button>
							</div>
						</div>

						<button
							onClick={() => handleSendMessage()}
							disabled={!userInput.trim()}
							className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
								userInput.trim()
									? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl"
									: "bg-slate-100 text-slate-400 cursor-not-allowed"
							}`}
						>
							<Send size={16} />
						</button>
					</div>
				</div>
			</div>

			{/* Modals */}
			<Modal
				title="Create Lead"
				open={showLeadModal}
				onCancel={() => handleModalClose('lead')}
				footer={null}
				width={800}
			>
				<CreateLead 
					performCancel={() => handleModalClose('lead')} 
					skipApi={true}
					onFormSubmit={(data) => handleEntityCreated('lead', data)}
				/>
			</Modal>

			<Modal
				title="Create Call"
				open={showCallModal}
				onCancel={() => handleModalClose('call')}
				footer={null}
				width={800}
			>
				<CreateCall 
					performCancel={() => handleModalClose('call')} 
					skipApi={true}
					onFormSubmit={(data) => handleEntityCreated('call', data)}
				/>
			</Modal>

			<Modal
				title="Create Meeting"
				open={showMeetingModal}
				onCancel={() => handleModalClose('meeting')}
				footer={null}
				width={800}
			>
				<CreateMeeting 
					performCancel={() => handleModalClose('meeting')} 
					skipApi={true}
					onFormSubmit={(data) => handleEntityCreated('meeting', data)}
				/>
			</Modal>

			<Modal
				title="Create Task"
				open={showTaskModal}
				onCancel={() => handleModalClose('task')}
				footer={null}
				width={800}
			>
				<CreateTask 
					performCancel={() => handleModalClose('task')} 
					skipApi={true}
					onFormSubmit={(data) => handleEntityCreated('task', data)}
				/>
			</Modal>
		</div>
  );
};

export default AiAgentChat;
