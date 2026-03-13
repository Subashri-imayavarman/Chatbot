import React, { createContext, useState, useContext } from 'react';

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([
    {
      id: '1',
      name: 'New Chat',
      messages: [],
      createdAt: new Date()
    }
  ]);
  const [activeChatId, setActiveChatId] = useState('1');
  const [isTyping, setIsTyping] = useState(false);

  const activeChat = chats.find(chat => chat.id === activeChatId);

  const createNewChat = () => {
    const newChat = {
      id: Date.now().toString(),
      name: `Chat ${chats.length + 1}`,
      messages: [],
      createdAt: new Date()
    };
    setChats([...chats, newChat]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = (chatId) => {
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);
    if (activeChatId === chatId && updatedChats.length > 0) {
      setActiveChatId(updatedChats[0].id);
    } else if (updatedChats.length === 0) {
      createNewChat();
    }
  };

  const addMessage = (chatId, message) => {
    setChats(prevChats => 
      prevChats.map(chat => 
        chat.id === chatId 
          ? { 
              ...chat, 
              messages: [...chat.messages, { 
                ...message, 
                id: Date.now() + Math.random(),
                timestamp: new Date() 
              }] 
            }
          : chat
      )
    );
  };

  const updateLastMessage = (chatId, text) => {
    setChats(prevChats => 
      prevChats.map(chat => {
        if (chat.id === chatId && chat.messages.length > 0) {
          const updatedMessages = [...chat.messages];
          const lastIndex = updatedMessages.length - 1;
          const lastMessage = updatedMessages[lastIndex];

          // Avoid duplicate appends if the same chunk arrives more than once.
          if (text && lastMessage.text.endsWith(text)) {
            return chat;
          }

          updatedMessages[lastIndex] = {
            ...lastMessage,
            text: `${lastMessage.text}${text}`
          };
          return { ...chat, messages: updatedMessages };
        }
        return chat;
      })
    );
  };

  const clearChat = (chatId) => {
    setChats(prevChats => 
      prevChats.map(chat => 
        chat.id === chatId 
          ? { ...chat, messages: [] }
          : chat
      )
    );
  };

  const value = {
    chats,
    activeChatId,
    activeChat,
    isTyping,
    setIsTyping,
    createNewChat,
    deleteChat,
    addMessage,
    updateLastMessage,
    clearChat,
    setActiveChatId
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};