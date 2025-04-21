import React from "react";
import { Card } from "react-bootstrap";

const RoomInfo = ({ roomDetails }) => {
  return (
    <Card className="my-3">
      <Card.Header>Thông tin phòng thi</Card.Header>
      <Card.Body>
        <p><strong>Phòng: </strong>{roomDetails.roomName}</p>
        <p><strong>Số người tham gia: </strong>{roomDetails.participants}</p>
        <p><strong>Giới hạn thời gian: </strong>{roomDetails.timeLimit} phút</p>
      </Card.Body>
    </Card>
  );
};

export default RoomInfo;
