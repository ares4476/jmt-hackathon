"use client";
import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { User, Lock, EyeOff } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <GlassCard className="w-full max-w-[400px] flex flex-col items-center pt-8 pb-10 px-8 relative overflow-hidden">
                {/* Background decoration for the card */}
                <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-[#D94443]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-[-50px] right-[-50px] w-32 h-32 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />

                {/* Logo Area */}
                <div className="mb-4 flex flex-col items-center w-full">
                    <div className="w-full max-h-[120px] relative flex justify-center">
                        <Image
                            src="/images/logo-jaiihai-load.png"
                            alt="Jai Jai Banner"
                            width={300}
                            height={120}
                            className="object-contain"
                            priority
                        />
                    </div>
                </div>

                {/* Welcome Text */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">ยินดีต้อนรับ</h2>
                    <p className="text-gray-500 text-sm">ใช้บัญชีที่คุณลงทะเบียนเพื่อเข้าสู่ระบบ</p>
                </div>

                {/* Form */}
                <form className="w-full space-y-5">
                    <Input
                        placeholder="รหัสผู้ใช้งาน"
                        icon={User}
                    />

                    <Input
                        placeholder="รหัสผ่าน"
                        type="password"
                        icon={Lock}
                        defaultValue="password123" // For demo visual matching
                    />

                    <Button className="w-full mt-4 shadow-xl shadow-[#D94443]/20" size="lg" type="button" onClick={() => window.location.href = '/queue/dashboard'}>
                        เข้าสู่ระบบ
                    </Button>

                    <div className="flex items-center gap-4 my-6 w-full">
                        <div className="h-[1px] bg-gray-200 flex-1"></div>
                        <span className="text-xs text-gray-400 font-medium">หรือเข้าสู่ระบบด้วย</span>
                        <div className="h-[1px] bg-gray-200 flex-1"></div>
                    </div>

                    <div className="flex justify-center gap-4 w-full">
                        {/* Google */}
                        <button type="button" onClick={() => window.location.href = '/queue/dashboard'} className="w-12 h-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors cursor-pointer">
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                        </button>

                        {/* Apple (iOS) */}
                        <button type="button" onClick={() => window.location.href = '/queue/dashboard'} className="w-12 h-12 rounded-full bg-black text-white shadow-sm flex items-center justify-center hover:bg-gray-800 transition-colors cursor-pointer">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.05 20.28c-.98.95-2.05.88-3.08.38-1.09-.52-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.37C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.78 1.18-.19 2.31-.89 3.51-.84 1.54.06 2.68.79 3.5 1.99-3.16 1.68-2.6 6.31.57 7.76-.71 1.91-1.78 3.53-2.66 4.28zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                            </svg>
                        </button>

                        {/* JPoint */}
                        <button type="button" onClick={() => window.location.href = '/queue/dashboard'} className="w-12 h-12 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center hover:bg-gray-50 transition-colors overflow-hidden p-1 cursor-pointer">
                            <Image
                                src="/images/JPOINT-LOGO.png"
                                alt="JPoint Login"
                                width={40}
                                height={40}
                                className="object-contain"
                            />
                        </button>
                    </div>
                </form>

            </GlassCard>
        </div>
    );
}
