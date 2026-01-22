import React from "react";
import { LucideIcon } from "lucide-react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    icon?: LucideIcon;
    label?: string;
    containerClassName?: string;
}

export function Input({
    icon: Icon,
    label,
    containerClassName = "",
    className = "",
    ...props
}: InputProps) {
    return (
        <div className={`w-full ${containerClassName}`}>
            {label && (
                <label className="block text-sm font-medium text-gray-600 mb-2 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#D94443] transition-colors">
                        <Icon size={20} strokeWidth={1.5} />
                    </div>
                )}
                <input
                    className={`
            w-full glass-input 
            ${Icon ? "pl-12" : "pl-5"} pr-4 py-3.5 
            rounded-[20px] 
            text-gray-800 placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-[#D94443]/20 focus:border-[#D94443]/30
            transition-all duration-300
            ${className}
          `}
                    {...props}
                />
            </div>
        </div>
    );
}
