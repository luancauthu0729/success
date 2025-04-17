import React, { useState } from 'react';
import './ParticipantPage.css';  // Tạo một file CSS riêng cho bảng
import { CircularProgressbar } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
const ParticipantPage = ({data}) => {
  let mydata = [
    {
      // _id: new ObjectId('67ff08f96ad2238172d6e322'),
      // studentId: new ObjectId('67e5faaf30856f546744f256'),
      name: 'Võ',
      score: '22',
      maxscore: '11',
      category: 'Đề 1',
      categoryId: '67f9d5ad3b2ea39727524e1e',
      count: 2,
      totalQuest: 2,
      correctanswer: 2,
      user: {
        fname: 'Võ',
        lname: 'luân Thành',
        email: 'luancauthu@gmail.com',
        gender: 1
      }
    }
  ]
  let myindex =10
  const mydatatest= data.filter(i=>i.studentId==localStorage.getItem('id'))
   if(mydatatest.length!=0){
    console.log('có vào đây ?',mydatatest.length)
    mydata=data.filter((i,index)=>i.studentId==localStorage.getItem('id'))
    myindex = data.findIndex(i => i.studentId == localStorage.getItem('id'));
   }
console.log(mydata)
  return (
    <div className="participant-page">
      {/* <h1 className="title">Bảng Xếp Hạng</h1> */}
      <table className="participant-table">
        <thead>
          <tr>
             <th>Hạng</th>
            <th>Tên</th>
            <th className='Accuracy-title'>Tỉ lệ</th>
            {/* <th>Điểm</th> */}
            <th>Tổng Điểm</th>
            <th>Chuyên Cần</th>
            <th>Trường</th>
          </tr>
        </thead>
        <tbody>
          {data.map((participant, index) => {
            const accuracy = ((participant.correctanswer / participant.totalQuest) * 100).toFixed(0);
            return (
              <>
                <tr key={index}>
               <td>
  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' :``}
  {index+1}
</td>
                <td>{`${participant.user.fname} ${participant.user.lname}`}</td>
                <td className='td-progress-bar'>
                  <div className="progress-bar-container table-hide-mobile">
                    <div
                      className="progress-bar"
                      style={{ width: `${accuracy}%` }}
                    ></div>
                  </div>
                  <div style={{ width: 100, height: 100 }} className='CircularProgressbarContainer'>
                  <CircularProgressbar value={accuracy} text={`${accuracy+"%"}`} />
                   <div className='CircularProgressbarContainer-text table-hide-pc'>{participant.correctanswer}/{participant.totalQuest}</div>
                 </div>
             
                  {/* {accuracy}%  */}
                </td>
                {/* <td>{participant.correctanswer}/{participant.totalQuest}</td> */}
                <td>{participant.score}</td>
                <td>{participant.count} lần</td>
                <td>{participant.user.school}</td>
                {/* <td>
                  <button className="evaluate-button">Evaluate</button>
                </td> */}
              </tr>
         
              </>
            
            );
          })}
          {mydata.id?(              <tr style={{
        position: 'sticky',
        bottom: 0,
        background: '#ffe082',
        fontWeight: 'bold',
        borderRadius:'10px'
      }}>
             <td>
  {myindex === 0 ? '🥇' : myindex === 1 ? '🥈' : myindex === 2 ? '🥉' :``}
  {myindex+1}
</td>
        <td>{mydata[0].user.fname+" "+mydata[0].user.lname}</td>
                <td className='td-progress-bar'>
                  <div className="progress-bar-container table-hide-mobile">
                    <div
                      className="progress-bar"
                      style={{ width: `${((mydata[0].correctanswer / mydata[0].totalQuest) * 100).toFixed(0)}%` }}
                    ></div>
                  </div>
                  <div style={{ width: 100, height: 100 }} className='CircularProgressbarContainer'>
                  <CircularProgressbar value={((mydata[0].correctanswer / mydata[0].totalQuest) * 100).toFixed(0)} text={`${mydata[0].correctanswer}/${mydata[0].totalQuest}`} />
                 </div>
             
                  {/* {accuracy}%  */}
                </td>
                {/* <td>{mydata[0].correctanswer}/{mydata[0].totalQuest}</td> */}
                <td>{mydata[0].score}</td>
                <td>{mydata[0].count} lần</td>
                <td>{mydata[0].user.school}</td>
      </tr>):''}
    
        </tbody>
      </table>
    </div>
  );
};

export default ParticipantPage;
