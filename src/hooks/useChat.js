import { useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import geminiService from '../services/geminiService';

export const useChatLogic = () => {
  const { 
    activeChat, 
    addMessage, 
    updateLastMessage, 
    setIsTyping 
  } = useChat();
  const [error, setError] = useState(null);
  const isSendingRef = useRef(false);

  const sendMessage = async (message) => {
    if (!message.trim() || isSendingRef.current) return;

    isSendingRef.current = true;

    try {
      setError(null);
      
      // Add user message
      addMessage(activeChat.id, {
        text: message,
        sender: 'user'
      });

      // Set typing indicator
      setIsTyping(true);

      // Add empty bot message that will be streamed
      addMessage(activeChat.id, {
        text: '',
        sender: 'bot'
      });

      // Send message to Gemini
      await geminiService.sendMessageStream(message, (chunk) => {
        updateLastMessage(activeChat.id, chunk);
      });

    } catch (err) {
      setError(err.message);
      // Add error message
      addMessage(activeChat.id, {
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        isError: true
      });
    } finally {
      setIsTyping(false);
      isSendingRef.current = false;
    }
  };

  return {
    sendMessage,
    error,
    messages: activeChat?.messages || []
  };
};