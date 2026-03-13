import React from 'react';
import { Button, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FiPlus, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import { useChat } from '../context/ChatContext';
import { formatDistanceToNow } from 'date-fns';

const Sidebar = () => {
  const { 
    chats, 
    activeChat,
    activeChatId, 
    createNewChat, 
    deleteChat, 
    setActiveChatId 
  } = useChat();

  const totalMessages = chats.reduce((count, chat) => count + chat.messages.length, 0);
  const activeMessages = activeChat?.messages?.length || 0;

  return (
    <div className="sidebar text-white d-flex flex-column vh-100 p-3">
      <div className="brand-deck mb-3">
        <p className="brand-label mb-1">Creative Console</p>
        <h5 className="mb-1">Neural Workspace</h5>
        <small className="text-white-50">Conversations with memory and flow</small>
      </div>

      <div className="insight-row d-grid gap-2 mb-3">
        <div className="insight-card">
          <span>Chats</span>
          <strong>{chats.length}</strong>
        </div>
        <div className="insight-card">
          <span>Messages</span>
          <strong>{totalMessages}</strong>
        </div>
        <div className="insight-card">
          <span>Current</span>
          <strong>{activeMessages}</strong>
        </div>
      </div>

      <Button 
        variant="primary" 
        className="mb-3 d-flex align-items-center justify-content-center gap-2"
        onClick={createNewChat}
      >
        <FiPlus /> New Chat
      </Button>
      
      <ListGroup variant="flush" className="flex-grow-1 overflow-auto">
        {chats.map(chat => (
          <ListGroupItem
            key={chat.id}
            action
            active={chat.id === activeChatId}
            onClick={() => setActiveChatId(chat.id)}
            className="bg-dark text-white border-secondary d-flex justify-content-between align-items-center"
          >
            <div className="d-flex align-items-center gap-2 overflow-hidden">
              <FiMessageSquare />
              <div className="overflow-hidden">
                <div className="text-truncate">{chat.name}</div>
                <small className="text-secondary">
                  {formatDistanceToNow(chat.createdAt, { addSuffix: true })}
                </small>
              </div>
            </div>
            <Button
              variant="link"
              size="sm"
              className="text-danger p-0"
              onClick={(e) => {
                e.stopPropagation();
                deleteChat(chat.id);
              }}
            >
              <FiTrash2 />
            </Button>
          </ListGroupItem>
        ))}
      </ListGroup>
    </div>
  );
};

export default Sidebar;