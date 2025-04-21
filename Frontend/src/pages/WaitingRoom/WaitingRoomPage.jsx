import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import Chat from "../../components/Chat";
import ParticipantCount from "../../components/ParticipantCount";
import RankingBoard from "../../components/RankingBoard";
import StartTime from "../../components/StartTime";
import Attendance from "../../components/Attendance";
import RoomInfo from "../../components/RoomInfo";
import './WaitingRoomPage.css'; // Import CSS riêng cho trang này

const WaitingRoomPage = () => {
  const rankings = [
    { name: "Nguyễn Văn A", score: 95 },
    { name: "Trần Thị B", score: 90 },
    { name: "Lê Minh C", score: 85 },
  ];

  const roomDetails = {
    roomName: "Phòng 101",
    participants: 30,
    timeLimit: 120,
  };

  return (
    <div className="waiting-room-page">
      <Container>
        <h1>Sảnh Chờ Phòng Luyện Thi</h1>
        <Row>
          <Col xs={12} md={6}>
            <Chat />
            <ParticipantCount count={45} />
            <StartTime time="2025-04-21T09:00:00" />
          </Col>
          <Col xs={12} md={6}>
            <RankingBoard rankings={rankings} />
            <Attendance />
            <RoomInfo roomDetails={roomDetails} />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default WaitingRoomPage;
