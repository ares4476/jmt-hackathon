import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { BottomNav } from "@/components/ui/BottomNav";
import { Input } from "@/components/ui/Input";
import { ChevronDown, Gift } from "lucide-react";

export default function MyCouponsPage() {
    return (
        <div className="min-h-screen pb-32">
            {/* Header Background */}
            <div className="bg-[#D94443] h-[180px] w-full rounded-b-[40px] absolute top-0 left-0 z-0 overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />
            </div>

            <div className="relative z-10 px-5 pt-12 max-w-md mx-auto">
                {/* Header Title */}
                <div className="flex justify-center mb-6">
                    <h1 className="text-white text-xl font-bold">คูปองของฉัน</h1>
                </div>

                {/* Dropdown Card */}
                <GlassCard className="mb-6 flex justify-between items-center py-4 !rounded-[24px]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-white text-xs font-bold font-serif">
                            JAS
                        </div>
                        <span className="font-medium text-gray-700">Jas Green Village รามคำแหง</span>
                    </div>
                    <ChevronDown className="text-gray-400" size={20} />
                </GlassCard>

                {/* Coupon List */}
                <div className="space-y-4">
                    {/* Coupon 1 */}
                    <CouponItem
                        title="โอชายะ"
                        desc="ส่วนลด 10 บาท เฉพาะเมนูที่ทางร้านกำหนดเท่านั้น"
                        discount="10"
                        icon="🧋"
                    />

                    {/* Coupon 2 */}
                    <CouponItem
                        title="เรโช วาฟเฟิล"
                        desc="ส่วนลด 15 บาท เฉพาะเมนูที่ทางร้านกำหนดเท่านั้น"
                        discount="15"
                        icon="🧇"
                    />

                    {/* Coupon 3 */}
                    <CouponItem
                        title="ข้าวแกงคุณแนน"
                        desc="ส่วนลด 10 บาท เฉพาะเมนูที่ทางร้านกำหนดเท่านั้น"
                        discount="10"
                        icon="🍛"
                        color="#FBC02D"
                    />

                    {/* Coupon 4 */}
                    <CouponItem
                        title="ชาพะยอม"
                        desc="ส่วนลด 15 บาท เฉพาะเมนูที่ทางร้านกำหนดเท่านั้น"
                        discount="15"
                        icon="🍵"
                        color="#1B5E20"
                    />
                </div>
            </div>

            <BottomNav />
        </div>
    );
}

function CouponItem({ title, desc, discount, icon, color = "#333" }: any) {
    return (
        <div className="relative bg-white rounded-[24px] p-0 overflow-hidden shadow-sm border border-gray-100">
            {/* Perforated edge effect - Pure CSS visualization */}
            <div className="absolute left-[30%] top-0 bottom-0 border-l-[2px] border-dashed border-red-100 z-10"></div>
            <div className="absolute left-[30%] -top-2 w-4 h-4 bg-[#f2f4f6] rounded-full -translate-x-1/2 z-10"></div>
            <div className="absolute left-[30%] -bottom-2 w-4 h-4 bg-[#f2f4f6] rounded-full -translate-x-1/2 z-10"></div>

            <div className="flex items-stretch min-h-[110px]">
                {/* Left Part: Icon */}
                <div className="w-[30%] flex items-center justify-center p-4">
                    <div className="flex flex-col items-center gap-2">
                        <div className="text-3xl" style={{ color }}>{icon}</div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center leading-tight">LOGO</span>
                    </div>
                </div>

                {/* Right Part: Content */}
                <div className="w-[70%] p-5 pl-6 flex flex-col justify-between">
                    <div>
                        <h3 className="font-bold text-gray-800 text-lg">{title}</h3>
                        <p className="text-xs text-gray-400 mt-1 leading-relaxed line-clamp-2">{desc}</p>
                    </div>

                    <div className="flex justify-between items-end mt-3">
                        <div className="bg-red-50 text-[#D94443] text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                            ส่วนลด ฿{discount}
                        </div>
                        <Gift className="text-red-100" size={32} />
                    </div>
                </div>
            </div>
        </div>
    )
}
