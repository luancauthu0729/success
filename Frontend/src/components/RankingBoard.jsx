import React from "react";
import { Card, ListGroup } from "react-bootstrap";

const RankingBoard = ({ rankings }) => {
  return (
    <Card className="my-3">
      <Card.Header>Bảng xếp hạng phòng thi</Card.Header>
      <Card.Body>
        <ListGroup variant="flush">
          {rankings.map((ranking, index) => (
            <ListGroup.Item key={index}>
              {ranking.name} - {ranking.score}
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card.Body>
    </Card>
  );
};

export default RankingBoard;
