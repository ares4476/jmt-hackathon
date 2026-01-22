"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, MapPin, Calendar, Clock, Users, Navigation } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { BottomNav } from "@/components/ui/BottomNav";

interface Booking {
  row_number: number;
  Rtable_RID: number;
  CustomerID: number;
  BranchID: number;
  RTableTypeID: string;
  Rtable_R_Date: string;
  Rtable_R_Time: string;
  Rtable_Status: string;
}

interface Branch {
  BranchID: number | string;
  BranchName: string;
  BranchLocation: string;
  Latitude?: number;
  Longitude?: number;
}

export default function BookingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params; // This is Rtable_RID
  
  const [booking, setBooking] = useState<Booking | null>(null);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all my bookings
        const res = await fetch("https://n8n.jmtnetwork.co.th/webhook/hk/mybook");
        const data = await res.json();
        
        const bookings = Array.isArray(data) ? data : [data];
        // Find the specific booking by Rtable_RID (id)
        // Note: id from params is string, Rtable_RID is number
        const foundBooking = bookings.find((b: Booking) => b.Rtable_RID === Number(id));
        
        if (foundBooking) {
          setBooking(foundBooking);
          
          // Fetch branch details
          try {
            // Assuming ShopID 209 for Suki Teenoi
            const branchRes = await fetch("https://n8n.jmtnetwork.co.th/webhook/hk/branch-list?shopid=209");
            const branchData = await branchRes.json();
            
            if (Array.isArray(branchData)) {
              const foundBranch = branchData.find((b: any) => Number(b.BranchID) === Number(foundBooking.BranchID));
              if (foundBranch) {
                setBranch(foundBranch);
              }
            }
          } catch (err) {
            console.error("Failed to fetch branch details", err);
          }
        }
      } catch (error) {
        console.error("Failed to fetch booking details", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleBack = () => {
    router.back();
  };

  const getTableSizeLabel = (type: string) => {
    if (type === 'A') return '1-2 ท่าน';
    if (type === 'B') return '3-4 ท่าน';
    if (type === 'C') return '5-6 ท่าน';
    return type;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D94443]"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <p className="text-gray-500 mb-4">ไม่พบข้อมูลการจอง</p>
        <button 
          onClick={() => router.push('/')}
          className="text-[#D94443] font-medium"
        >
          กลับหน้าหลัก
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
       {/* Header Background */}
       <div className="bg-[#D94443] h-[220px] w-full rounded-b-[40px] absolute top-0 left-0 z-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/4" />
      </div>

      <div className="relative z-10 px-6 pt-12 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 text-white">
          <button 
            onClick={handleBack}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">รายละเอียดการจอง</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Status Card */}
        <div className="bg-white rounded-[32px] p-6 shadow-xl shadow-gray-200/50 mb-6 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-300 to-yellow-500" />
            
            <div className="inline-block px-4 py-1.5 rounded-full bg-yellow-50 text-yellow-600 font-bold text-sm mb-4 border border-yellow-100">
                {booking.Rtable_Status}
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                {branch?.BranchName || `สาขา ${booking.BranchID}`}
            </h2>
            <p className="text-gray-500 text-sm flex items-center justify-center gap-1 mb-6">
                <MapPin size={14} />
                สาขาลำดับที่ {booking.BranchID}
            </p>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-xs font-medium mb-1">
                        <Calendar size={14} /> วันที่
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                        {booking.Rtable_R_Date}
                    </div>
                </div>
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-center justify-center gap-2 text-gray-400 text-xs font-medium mb-1">
                        <Clock size={14} /> เวลา
                    </div>
                    <div className="text-lg font-bold text-gray-800">
                        {booking.Rtable_R_Time} น.
                    </div>
                </div>
            </div>
        </div>

        {/* Details List */}
        <div className="bg-white rounded-[32px] p-6 shadow-lg shadow-gray-100 mb-6">
            <h3 className="font-bold text-gray-800 mb-4 text-lg">ข้อมูลเพิ่มเติม</h3>
            
            <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Users size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">ประเภทโต๊ะ</p>
                            <p className="font-bold text-gray-800">Type {booking.RTableTypeID}</p>
                        </div>
                    </div>
                    <span className="text-sm font-medium text-gray-600 bg-white px-3 py-1 rounded-full shadow-sm">
                        {getTableSizeLabel(booking.RTableTypeID)}
                    </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-gray-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                            <span className="font-bold text-sm">ID</span>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">รหัสการจอง</p>
                            <p className="font-bold text-gray-800">#{booking.Rtable_RID}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Actions */}
        {branch?.BranchLocation && (
             <a 
                href={branch.BranchLocation}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-[#D94443] text-white font-bold text-center py-4 rounded-[24px] shadow-lg shadow-red-200 mb-4 flex items-center justify-center gap-2 hover:bg-[#c63534] transition-colors"
             >
                <Navigation size={20} />
                นำทางไปยังร้าน
             </a>
        )}

      </div>

      <BottomNav />
    </div>
  );
}
