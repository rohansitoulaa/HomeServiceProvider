import express from "express";
import {
  signup,
  verifyUser,
  requestPasswordReset,
  resetPassword,
  login,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/verify-user", verifyUser);

router.post("/request-reset", requestPasswordReset);
router.post("/reset-password", resetPassword);
router.post("/login", login);

export default router;
