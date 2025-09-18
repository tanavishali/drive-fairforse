// pages/signup.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
// optional: import PhoneInput if you use it
// import { PhoneInput } from "react-international-phone";
// import "react-international-phone/style.css";

const Signup = () => {
  const navigate = useNavigate();

  const [orgName, setOrgname] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
console.log(email);

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!orgName || !firstName || !email || !phoneNumber) {
      alert("All required fields must be filled.");
      return;
    }

    try {
      const { data } = await axios.post(
        "http://192.168.10.13:8081/api/auth/register",
        {
          orgName,
          firstName,
          lastName,
          email,
          phoneNumber,
          password: null,
        }
      );

      console.log("Signup Success:", data);
      // backend returns userId => navigate to OTP route using that id
      const userId = data.userId || data.user?._id || data.user?.id;
      if (!userId) {
        alert("Signup succeeded but no userId returned by API.");
        return;
      }

      navigate(`/otp/${userId}`);
    } catch (err) {
      console.error("Signup error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Signup failed. Try again.");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-2xl font-bold mb-4 text-center">Signup</h2>
      <form onSubmit={handleSignup} className="space-y-4">
        <input
          type="text"
          placeholder="Organization Name"
          value={orgName}
          onChange={(e) => setOrgname(e.target.value)}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <input
          type="text"
          placeholder="+92 300 0000000"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          required
          className="w-full border px-3 py-2 rounded"
        />
        <button className="w-full bg-blue-600 text-white py-2 rounded">
          Signup
        </button>
      </form>
    </div>
  );
};

export default Signup;
