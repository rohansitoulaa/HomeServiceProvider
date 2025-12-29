import React from "react";
import { motion } from "framer-motion";

export default function Button({
  theme = "green", // "green" | "blueOutline" | "link"
  icon,
  iconPlacement = "left", // "left" | "right"
  children,
  className = "",
  disabled = false,
  ...props
}) {
  const isLink = theme === "link";

  return (
    <motion.button
      disabled={disabled}
    //   whileHover={disabled ? {} : { y: -1 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={[
        "inline-flex items-center justify-center gap-2",
        isLink ? "" : "px-4 py-2.5 rounded-xl",
        "text-sm font-medium tracking-tight",
        "focus:outline-none focus:ring-0",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        // theme styles inline (no constants / variables)
        theme === "green"
          ? "text-[#2F7D5A] border-[#DCE6E1] bg-linear-to-br from-[#c0d4c7] via-[#c0d4c7] to-[#c0d4c7] hover:from-[#a0b8a8] hover:to-[#a0b8a8] shadow-sm"
          : theme === "blueOutline"
          ? "text-[#2E5AAC] border-[#D6DFF2] bg-linear-to-br from-[#F2F6FF] via-[#F2F6FF] to-[#F2F6FF] hover:border-[#C0CEF0] shadow-sm"
          : "text-[#2A3A33] bg-transparent  border-transparent px-0 py-0 rounded-none hover:underline underline-offset-4",
        className,
      ].join(" ")}
      {...props}
    >
      {icon && iconPlacement === "left" && (
        <span className="text-lg opacity-80">{icon}</span>
      )}

      <span>{children}</span>

      {icon && iconPlacement === "right" && (
        <span className="text-lg opacity-80">{icon}</span>
      )}
    </motion.button>
  );
}
