import React from "react";
import "./BankPaymentHistory.css";

const payments = [
  {
    id: "TXN123456",
    bank: "Vietcombank",
    amount: 2500000,
    status: "Thành công",
    date: "2025-05-30 14:23",
  },
  {
    id: "TXN123457",
    bank: "Techcombank",
    amount: 1200000,
    status: "Đang xử lý",
    date: "2025-05-29 10:11",
  },
  {
    id: "TXN123458",
    bank: "ACB",
    amount: 530000,
    status: "Thất bại",
    date: "2025-05-28 18:45",
  },
];

const getStatusClass = (status) => {
  switch (status) {
    case "Thành công":
      return "status success";
    case "Đang xử lý":
      return "status pending";
    case "Thất bại":
      return "status failed";
    default:
      return "status unknown";
  }
};

const BankPaymentHistory = () => {
  return (
    <div className="payment-history-container">
      <div className="payment-card">
        <h2 className="payment-title">Lịch Sử Thanh Toán Ngân Hàng</h2>
        <div className="payment-table-wrapper">
          <table className="payment-table">
            <thead>
              <tr>
                <th>Mã Giao Dịch</th>
                <th>Ngân Hàng</th>
                <th>Số Tiền</th>
                <th>Trạng Thái</th>
                <th>Thời Gian</th>
              </tr>
            </thead>
            <tbody>
              {/* {payments.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.bank}</td>
                  <td>{p.amount.toLocaleString()} ₫</td>
                  <td><span className={getStatusClass(p.status)}>{p.status}</span></td>
                  <td>{p.date}</td>
                </tr>
              ))} */}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BankPaymentHistory;
