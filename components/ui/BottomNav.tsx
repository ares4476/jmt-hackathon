"use client";
import React from "react";
import { Home, Ticket, Scan, Clock, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <div className="fixed bottom-0 left-0 right-0 py-4 px-6 bg-white/80 backdrop-blur-xl border-t border-gray-100/50 rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-50">
            <div className="flex justify-between items-end max-w-md mx-auto">
                <NavItem href="/" icon={Home} label="หน้าแรก" active={isActive("/")} />
                <NavItem href="/queue/my-list" icon={Ticket} label="คูปอง" active={isActive("/queue/my-list")} />

                {/* Scan Button (Center) */}
                <div className="relative mb-4 -mx-2">
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center p-1">
                        <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center">
                            <Scan className="text-gray-500" size={28} />
                        </div>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium block text-center mt-7">จ่ายเงิน</span>
                </div>

                <NavItem href="/queue/history" icon={Clock} label="ประวัติ" active={isActive("/queue/history")} />
                <NavItem href="/queue/profile" icon={User} label="โปรไฟล์" active={isActive("/queue/profile")} />
            </div>
        </div>
    );
}

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active: boolean }) {
    return (
        <Link href={href} className="flex flex-col items-center justify-center gap-1 w-14">
            <div className={`transition-colors duration-300 ${active ? "text-[#D94443]" : "text-gray-400"}`}>
                <Icon size={24} strokeWidth={active ? 2.5 : 2} />
            </div>
            <span className={`text-[10px] font-medium transition-colors ${active ? "text-[#D94443]" : "text-gray-400"}`}>
                {label}
            </span>
        </Link>
    );
}
