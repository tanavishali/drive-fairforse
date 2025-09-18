// pages/OtpVerification.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const OtpVerification = () => {
  const { id } = useParams(); // id === userId
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    try {
      const { data } = await axios.post(
        "http://192.168.10.13:8081/api/auth/verify-otp",
        {
          userId: id, // backend expects userId
          otp,
        }
      );

      console.log("OTP verification response:", data);
      // on success navigate to set-password route
      navigate(`/set-password/${id}`);
    } catch (err) {
      console.error("OTP verification failed:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Invalid OTP. Please try again.");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-center">Verify OTP</h2>
      <form onSubmit={handleVerifyOtp} className="space-y-4">
        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <button className="w-full bg-green-600 text-white py-2 rounded">
          Verify OTP
        </button>
      </form>
    </div>
  );
};

export default OtpVerification;
