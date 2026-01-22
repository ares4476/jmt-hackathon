import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost";
    size?: "sm" | "md" | "lg";
}

export function Button({
    children,
    className = "",
    variant = "primary",
    size = "md",
    ...props
}: ButtonProps) {
    const baseStyles = "inline-flex items-center justify-center font-medium transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

    const variants = {
        primary: "bg-[#D94443] text-white shadow-[0_4px_14px_0_rgba(217,68,67,0.39)] hover:shadow-[0_6px_20px_rgba(217,68,67,0.23)] hover:bg-[#c63534]",
        secondary: "bg-white text-[#D94443] border border-[#D94443]/20 hover:bg-[#D94443]/5",
        outline: "border border-gray-200 text-gray-600 hover:bg-gray-50",
        ghost: "text-[#D94443] hover:bg-[#D94443]/10",
    };

    const sizes = {
        sm: "px-4 py-2 text-sm rounded-xl",
        md: "px-6 py-3 text-base rounded-[20px]",
        lg: "px-8 py-4 text-lg rounded-[24px]",
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
