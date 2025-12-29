import React from "react";
import { motion } from "framer-motion";
import { NavLink, useNavigate } from "react-router-dom";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import { FiMail, FiArrowRight } from "react-icons/fi";
import { api } from "../../../lib/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });

      if (res.data?.ok) {
        // later you can store token/user in localStorage if you return it
        // localStorage.setItem("token", res.data.token);

        alert("Login success!");
        // navigate("/dashboard"); // later
        return;
      }

      alert(res.data?.message || "Login failed");
    } catch (err) {
      const msg = err?.response?.data?.message || "Login failed";

      // if backend says user not verified, send to verification page
      if (err?.response?.data?.code === "NOT_VERIFIED") {
        navigate("/verification", { state: { type: "verifyuser", email } });
        return;
      }

      alert(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      alert("Please enter your email first.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/request-reset", { email });
      navigate("/verification", { state: { type: "resetpass", email } });
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to request reset code");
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
            Welcome back
          </h1>
          <p className="mt-1 text-center text-md text-[#6B7F75]">
            Sign in to your account
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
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
            placeholder="enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex justify-start">
            <Button
              theme="link"
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
            >
              Forgot password?
            </Button>
          </div>

          <Button
            theme="green"
            type="submit"
            icon={<FiArrowRight />}
            iconPlacement="right"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Login"}
          </Button>

          <div className="pt-3 text-center">
            <span className="text-sm text-[#6B7F75]">New user?</span>{" "}
            <NavLink to="/signup">
              <Button theme="link" type="button" disabled={loading}>
                Create account
              </Button>
            </NavLink>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
