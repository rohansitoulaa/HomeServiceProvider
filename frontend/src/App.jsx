import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./ui/auth/login/Login.jsx";
import Signup from "./ui/auth/signup/Signup.jsx";
import VerificationCode from "./ui/auth/verification/VerificationCode.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
      <Route path="/verification" element={<VerificationCode />} />
    </Routes>
  );
}
