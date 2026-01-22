import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
}

export function GlassCard({ children, className = "", ...props }: GlassCardProps) {
    return (
        <div
            className={`glass-panel rounded-[28px] p-6 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}
