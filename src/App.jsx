import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { FiMenu } from 'react-icons/fi';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import './styles/custom.css';

function App() {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [theme, setTheme] = useState('bright');

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <Container fluid className="app-shell p-0" data-theme={theme}>
      <div className="ambient-orb ambient-orb-left" />
      <div className="ambient-orb ambient-orb-right" />

      <Row className="g-0 app-grid">
        <Button 
          variant="light" 
          className="d-md-none position-fixed m-2 z-3 mobile-menu-toggle"
          onClick={() => setSidebarVisible(!sidebarVisible)}
          style={{ top: 0, left: 0 }}
        >
          <FiMenu />
        </Button>

        <Col 
          md={4}
          lg={3}
          xl={3}
          className={`sidebar-column position-fixed position-md-relative h-100 ${!sidebarVisible ? 'd-none' : ''} d-md-block`}
        >
          <div className="sidebar-frame">
            <Sidebar />
          </div>
        </Col>

        <Col md={8} lg={9} xl={9} className="ms-auto main-column">
          <div className="chat-canvas">
            <ChatInterface theme={theme} onThemeChange={setTheme} />
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default App;