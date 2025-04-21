import React from "react";
import { Card } from "react-bootstrap";
import { format } from 'date-fns';

const StartTime = ({ time }) => {
  return (
    <Card className="my-3">
      <Card.Header>Thời gian bắt đầu thi</Card.Header>
      <Card.Body>
        <h4>{format(new Date(time), 'HH:mm a, d MMM yyyy')}</h4>
      </Card.Body>
    </Card>
  );
};

export default StartTime;
