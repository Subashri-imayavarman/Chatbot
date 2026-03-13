import React from 'react';
import { Card, Button } from 'react-bootstrap';
import ReactMarkdown from 'react-markdown';
import { FiUser, FiCpu, FiCopy, FiCheck } from 'react-icons/fi';
import { format } from 'date-fns';

const ChatMessage = ({ message, onCopyMessage, isCopied }) => {
  const isBot = message.sender === 'bot';
  
  return (
    <div className={`message-wrapper d-flex ${isBot ? '' : 'justify-content-end'} mb-3`}>
      <div className={`d-flex ${isBot ? 'flex-row' : 'flex-row-reverse'} gap-2`} style={{ maxWidth: '80%' }}>
        <div className={`avatar d-flex align-items-center justify-content-center rounded-circle ${isBot ? 'bg-primary' : 'bg-success'}`} style={{ width: '40px', height: '40px' }}>
          {isBot ? <FiCpu className="text-white" /> : <FiUser className="text-white" />}
        </div>
        
        <Card 
          className={`message ${isBot ? 'bg-light' : 'bg-primary text-white'}`}
          style={{ borderRadius: '18px' }}
        >
          <Card.Body className="p-3">
            {message.isError ? (
              <div className="text-danger">{message.text}</div>
            ) : (
              <ReactMarkdown>{message.text}</ReactMarkdown>
            )}
            <div className="d-flex justify-content-between align-items-center mt-2">
              <small className={`${isBot ? 'text-secondary' : 'text-white-50'}`}>
                {format(message.timestamp, 'hh:mm a')}
              </small>
              <Button
                variant="link"
                size="sm"
                className={`p-0 message-copy-btn ${isBot ? 'text-secondary' : 'text-white-50'}`}
                onClick={() => onCopyMessage?.(message.id, message.text)}
                title="Copy message"
              >
                {isCopied ? <FiCheck /> : <FiCopy />}
              </Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default ChatMessage;