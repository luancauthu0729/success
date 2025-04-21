import React from "react";
import { Card } from "react-bootstrap";

const ParticipantCount = ({ count }) => {
  return (
    <Card className="my-3">
      <Card.Header>Số người đang ở sảnh</Card.Header>
      <Card.Body>
        <h3>{count}</h3>
      </Card.Body>
    </Card>
  );
};

export default ParticipantCount;
