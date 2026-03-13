import React, { useRef, useEffect, useState } from 'react';
import { Container, Alert, Button, Badge } from 'react-bootstrap';
import { FiDownload, FiTrash2, FiCheck, FiSun, FiMoon, FiZap } from 'react-icons/fi';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import { useChat } from '../context/ChatContext';
import { useChatLogic } from '../hooks/useChat';
import config from '../config';

const QUICK_PROMPTS = [
  'Summarize this topic in simple points.',
  'Draft a professional email reply for me.',
  'Give me a step-by-step plan to learn React.',
  'Explain this concept with a real-world example.',
  'Translate this into Tamil in a simple tone.',
  'Give me 5 creative ideas for this topic.'
];

const TOP_BAR_ACTIONS = [
  'Explain simply',
  'Translate to Tamil',
  'Short reply only',
  'Idea generator',
  'Study notes',
  'Email draft'
];

const ChatInterface = ({ theme = 'bright', onThemeChange }) => {
  const { isTyping, activeChat, clearChat } = useChat();
  const { sendMessage, error, messages } = useChatLogic();
  const messagesEndRef = useRef(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const [actionInfo, setActionInfo] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuickSend = (prompt) => {
    sendMessage(prompt);
  };

  const handleSurprisePrompt = () => {
    const randomPrompt = QUICK_PROMPTS[Math.floor(Math.random() * QUICK_PROMPTS.length)];
    setActionInfo('Surprise prompt launched');
    setTimeout(() => setActionInfo(''), 1800);
    handleQuickSend(randomPrompt);
  };

  const handleCopyMessage = async (messageId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 1500);
    } catch (copyError) {
      console.error('Copy failed:', copyError);
    }
  };

  const handleExportChat = () => {
    if (!activeChat?.messages?.length) return;

    const exportData = activeChat.messages
      .map(msg => `[${new Date(msg.timestamp).toLocaleTimeString()}] ${msg.sender.toUpperCase()}: ${msg.text}`)
      .join('\n\n');

    const blob = new Blob([exportData], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeChat.name.replace(/\s+/g, '-').toLowerCase()}-chat.txt`;
    link.click();
    URL.revokeObjectURL(url);

    setActionInfo('Chat exported successfully');
    setTimeout(() => setActionInfo(''), 1800);
  };

  const handleClearChat = () => {
    if (!activeChat?.messages?.length) return;
    clearChat(activeChat.id);
    setActionInfo('Chat cleared');
    setTimeout(() => setActionInfo(''), 1800);
  };

  return (
    <Container fluid className="chat-interface h-100 d-flex flex-column p-0">
      <div className="chat-header p-3 p-md-4">
        <div className="command-ribbon d-flex justify-content-between align-items-start gap-3 flex-wrap">
          <div className="header-copy">
            <h4 className="mb-1 app-title">TrixX Chatbot</h4>
            <small className="text-secondary">Model: {config.geminiModel}</small>
            <div className="theme-switcher mt-3 d-flex flex-wrap gap-2 align-items-center">
              <Button
                variant="light"
                className={`mode-toggle-btn ${theme === 'bright' ? 'active' : ''}`}
                onClick={() => onThemeChange?.('bright')}
              >
                <FiSun className="me-2" /> Bright Mode
              </Button>
              <Button
                variant="light"
                className={`mode-toggle-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => onThemeChange?.('dark')}
              >
                <FiMoon className="me-2" /> Dark Mode
              </Button>
              <Badge bg="light" text="dark" className="status-pill">Fast replies</Badge>
              <Badge bg="light" text="dark" className="status-pill">Tamil + Tanglish + English</Badge>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Button
              variant="light"
              className="header-action-btn surprise-btn"
              onClick={handleSurprisePrompt}
              disabled={isTyping}
            >
              <FiZap className="me-2" /> Surprise Me
            </Button>

            <Button
              variant="light"
              className="header-action-btn"
              onClick={handleExportChat}
              disabled={!activeChat?.messages?.length}
            >
              <FiDownload className="me-2" /> Export
            </Button>
            <Button
              variant="light"
              className="header-action-btn text-danger"
              onClick={handleClearChat}
              disabled={!activeChat?.messages?.length}
            >
              <FiTrash2 className="me-2" /> Clear
            </Button>
          </div>
        </div>

        <div className="top-action-bar mt-3 d-flex flex-wrap gap-2">
          {TOP_BAR_ACTIONS.map(action => (
            <Button
              key={`action-${action}`}
              variant="light"
              className="prompt-rail-chip top-action-chip"
              onClick={() => handleQuickSend(action)}
              disabled={isTyping}
            >
              {action}
            </Button>
          ))}
        </div>

        <div className="prompt-rail mt-3 d-flex flex-wrap gap-2">
          {QUICK_PROMPTS.slice(0, 4).map(prompt => (
            <Button
              key={`rail-${prompt}`}
              variant="light"
              className="prompt-rail-chip featured-rail-chip"
              onClick={() => handleQuickSend(prompt)}
              disabled={isTyping}
            >
              {prompt}
            </Button>
          ))}
        </div>

        {actionInfo && (
          <Badge bg="success" className="mt-3 action-badge">
            <FiCheck className="me-1" /> {actionInfo}
          </Badge>
        )}
      </div>

      <div className="chat-messages flex-grow-1 overflow-auto p-3">
        {messages.length === 0 ? (
          <div className="empty-state text-center mt-5">
            <h4>Welcome to TrixX Chatbot</h4>
            <p className="text-secondary mb-4">Start with a quick prompt or write your own message below.</p>
            <div className="quick-prompts d-flex flex-wrap justify-content-center gap-2">
              {QUICK_PROMPTS.map(prompt => (
                <Button
                  key={prompt}
                  variant="light"
                  className="prompt-chip"
                  onClick={() => sendMessage(prompt)}
                  disabled={isTyping}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(message => (
            <ChatMessage
              key={message.id}
              message={message}
              onCopyMessage={handleCopyMessage}
              isCopied={copiedMessageId === message.id}
            />
          ))
        )}
        
        {isTyping && <TypingIndicator />}
        
        {error && (
          <Alert variant="danger" className="mt-3">
            {error}
          </Alert>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <ChatInput onSendMessage={sendMessage} disabled={isTyping} />
    </Container>
  );
};

export default ChatInterface;