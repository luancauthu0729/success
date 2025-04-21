import React from "react";
import { Card } from "react-bootstrap";
import { FaComments } from "react-icons/fa";

const Chat = () => {
  return (
    <Card className="my-3">
      <Card.Header>
        <FaComments /> Chat
      </Card.Header>
      <Card.Body>
        <p>Chào mừng bạn đến với sảnh chờ, bạn có thể trò chuyện với mọi người ở đây.</p>
      </Card.Body>
    </Card>
  );
};

export default Chat;
