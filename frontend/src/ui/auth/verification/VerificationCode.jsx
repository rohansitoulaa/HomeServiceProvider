import React from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate, NavLink } from "react-router-dom";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import { FiArrowRight, FiKey } from "react-icons/fi";
import { api } from "../../../lib/api";

export default function VerificationCode() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const type = state?.type; // "verifyuser" | "resetpass"
  const email = state?.email;

  const [code, setCode] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");

  const submit = async (e) => {
    e.preventDefault();

    if (!email || !type) {
      alert("Missing email/type. Please start the flow again.");
      return;
    }

    if (type === "verifyuser") {
      const res = await api.post("/auth/verify-user", { email, code });
      if (res.data?.ok) {
        alert("Verified! You can login now.");
        navigate("/login");
      }
      return;
    }

    if (type === "resetpass") {
      if (!newPassword) {
        alert("Please enter a new password.");
        return;
      }
      const res = await api.post("/auth/reset-password", {
        email,
        code,
        newPassword,
      });
      if (res.data?.ok) {
        alert("Password updated! Please login.");
        navigate("/login");
      }
      return;
    }
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[#F8FAF9] px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        className="
          w-full max-w-[420px]
          rounded-2xl border border-[#DCE6E1]
          bg-linear-to-br from-[#F8FAF9] via-[#EEF6F1] to-[#E3F2EA]
          shadow-xl p-6
        "
      >
        <div className="mb-6">
          <h1 className="text-center text-3xl font-semibold text-[#2A3A33]">
            {type === "resetpass" ? "Reset password" : "Verify email"}
          </h1>
          <p className="mt-1 text-center text-md text-[#6B7F75]">
            {email ? `Code sent to ${email}` : "Code sent to your email"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Verification code"
            type="text"
            placeholder="enter 6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
            icon={<FiKey />}
            required
          />

          {type === "resetpass" && (
            <Input
              label="New password"
              type="password"
              placeholder="enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          )}

          <Button theme="green" icon={<FiArrowRight />} iconPlacement="right" className="w-full">
            {type === "resetpass" ? "Update password" : "Verify"}
          </Button>

          <div className="pt-3 text-center">
            <NavLink to="/login">
              <Button theme="link" type="button">Back to login</Button>
            </NavLink>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
