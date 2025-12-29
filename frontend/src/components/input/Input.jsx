import React from "react";
import { motion } from "framer-motion";
import { FiEye, FiEyeOff } from "react-icons/fi";

export default function Input({
  label,
  icon,
  type = "text",
  className = "",
  ...props
}) {
  const isPassword = type === "password";
  const [visible, setVisible] = React.useState(false);

  return (
    <label className="block w-full">
      {label && (
        <div className="mb-1.5 text-xs font-medium text-[#6B7F75]">
          {label}
        </div>
      )}

      <div className="relative">
        <motion.input
          type={isPassword ? (visible ? "text" : "password") : type}
          whileFocus={{ y: -0.5 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          className={[
            "w-full rounded-xl",
            " border-[#DCE6E1]",
            "bg-[#F8FAF9]",
            "px-3 py-3 pr-11",
            "text-sm text-[#2A3A33]",
            "placeholder:text-[#8FA69B]",
            "focus:outline-none focus:ring-0 focus:border-[#B7D9C8]",
            "transition-colors",
            className,
          ].join(" ")}
          {...props}
        />

        {(icon || isPassword) && (
          <button
            type="button"
            onClick={() => isPassword && setVisible((v) => !v)}
            className="
              absolute right-2 top-1/2 -translate-y-1/2
              cursor-pointer
              h-9 w-9 rounded-lg
               border-[#DCE6E1]
              bg-[#F8FAF9]
              text-[#6B7F75]
              grid place-items-center
              focus:outline-none focus:ring-0
            "
          >
            {isPassword ? (visible ? <FiEye /> : <FiEyeOff />) : icon}
          </button>
        )}
      </div>
    </label>
  );
}
