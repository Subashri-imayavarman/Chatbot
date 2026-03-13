import React from 'react';
import { Spinner } from 'react-bootstrap';

const TypingIndicator = () => {
  return (
    <div className="typing-indicator d-flex align-items-center gap-2 p-3">
      <Spinner animation="grow" size="sm" variant="primary" />
      <Spinner animation="grow" size="sm" variant="primary" />
      <Spinner animation="grow" size="sm" variant="primary" />
      <span className="ms-2 text-secondary">AI is thinking...</span>
    </div>
  );
};

export default TypingIndicator;