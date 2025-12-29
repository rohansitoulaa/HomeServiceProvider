import React from "react";
import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import { FiMail, FiArrowRight, FiUser, FiPhone } from "react-icons/fi";
import { api } from "../../../lib/api";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [role, setRole] = React.useState("customer"); // default

  const [loading, setLoading] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();

    // Nepal mobile: 10 digits, starts 96/97/98
    const isValidNepalMobile = /^(96|97|98)\d{8}$/.test(phone);
    if (!isValidNepalMobile) {
      alert("Please enter a valid Nepali mobile number (10 digits, starts 96/97/98).");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/signup", {
        fullName,
        email,
        password,
        phoneNumber: phone, // backend adds +977
        role, // customer/provider
      });

      if (res.data?.ok) {
        navigate("/verification", { state: { type: "verifyuser", email } });
      } else {
        alert(res.data?.message || "Signup failed");
      }
    } catch (err) {
      alert(err?.response?.data?.message || "Signup failed (server not reachable)");
    } finally {
      setLoading(false);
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
          rounded-2xl
          border border-[#DCE6E1]
          bg-linear-to-br
          from-[#F8FAF9]
          via-[#EEF6F1]
          to-[#E3F2EA]
          shadow-xl
          p-6
        "
      >
        <div className="mb-6">
          <h1 className="text-center text-4xl font-semibold text-[#2A3A33]">
            Create account
          </h1>
          <p className="mt-1 text-center text-md text-[#6B7F75]">
            Sign up to get started
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Full name"
            type="text"
            placeholder="enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            icon={<FiUser />}
            required
          />

          <Input
            label="Email"
            type="email"
            placeholder="enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<FiMail />}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {/* Role */}
          <div>
            <div className="mb-1.5 text-xs font-medium text-[#6B7F75]">
              Role
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="
                w-full rounded-xl border border-[#DCE6E1] bg-[#F8FAF9]
                px-3 py-3 text-sm text-[#2A3A33]
                focus:outline-none focus:ring-0 focus:border-[#B7D9C8]
              "
            >
              <option value="customer">customer</option>
              <option value="provider">provider</option>
            </select>
          </div>

          {/* Nepal Phone */}
          <div>
            <div className="mb-1.5 text-xs font-medium text-[#6B7F75]">
              Phone number
            </div>

            <div className="flex gap-2">
              <div
                className="
                  flex items-center justify-center
                  px-3 rounded-xl
                  border border-[#DCE6E1]
                  bg-[#F8FAF9]
                  text-sm text-[#2A3A33]
                "
              >
                +977
              </div>

              <div className="relative flex-1">
                <motion.input
                  type="tel"
                  placeholder="98XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ""))}
                  maxLength={10}
                  whileFocus={{ y: -0.5 }}
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className="
                    w-full rounded-xl border border-[#DCE6E1] bg-[#F8FAF9]
                    px-3 py-3 pr-11 text-sm text-[#2A3A33]
                    placeholder:text-[#8FA69B]
                    focus:outline-none focus:ring-0 focus:border-[#B7D9C8]
                  "
                  required
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B7F75]">
                  <FiPhone />
                </div>
              </div>
            </div>
          </div>

          <Button
            theme="green"
            type="submit"
            icon={<FiArrowRight />}
            iconPlacement="right"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Create account"}
          </Button>

          <div className="pt-3 text-center">
            <span className="text-sm text-[#6B7F75]">
              Already have an account?
            </span>{" "}
            <NavLink to="/login">
              <Button theme="link" type="button" disabled={loading}>
                Login
              </Button>
            </NavLink>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
