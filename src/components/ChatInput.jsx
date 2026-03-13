import React, { useState } from 'react';
import { Form, Button, InputGroup } from 'react-bootstrap';
import { FiSend, FiMic, FiPaperclip } from 'react-icons/fi';

const ChatInput = ({ onSendMessage, disabled }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage('');
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="chat-input p-3 border-top">
      <InputGroup>
        <Button variant="outline-secondary" disabled={disabled}>
          <FiPaperclip />
        </Button>
        
        <Form.Control
          type="text"
          placeholder="Type in English, Tamil, or Tanglish..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={disabled}
          className="border-start-0 border-end-0"
        />
        
        <Button 
          variant="outline-secondary" 
          disabled={disabled}
          className="border-start-0"
        >
          <FiMic />
        </Button>
        
        <Button 
          variant="primary" 
          type="submit" 
          disabled={!message.trim() || disabled}
        >
          <FiSend />
        </Button>
      </InputGroup>
    </Form>
  );
};

export default ChatInput;