import React from "react";
import { ChevronRight } from "lucide-react";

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

interface BookingCardProps {
  booking: Booking;
  branchName: string;
  timeLeft: string;
  onClick?: () => void;
}

export function BookingCard({ booking, branchName, timeLeft, onClick }: BookingCardProps) {
  // Extract day/month for display
  const [day, month] = booking.Rtable_R_Date.split('/');
  const [hour, minute] = booking.Rtable_R_Time.split(':');

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-[20px] p-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)] border border-gray-100 flex items-center gap-3 active:scale-98 transition-transform cursor-pointer"
    >
      {/* Date/Time Box - Red Block */}
      <div className="bg-gradient-to-br from-[#D94443] to-[#BC3332] text-white rounded-2xl w-[70px] h-[70px] flex flex-col items-center justify-center shadow-lg shadow-red-200 shrink-0">
        <span className="text-[10px] font-medium opacity-90">{day}/{month}</span>
        <span className="text-xl font-bold leading-none mt-1">{hour}:{minute}</span>
        <span className="text-[9px] mt-1 opacity-80">น.</span>
      </div>

      {/* Info Section */}
      <div className="flex-1 min-w-0 py-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-orange-50 text-orange-600 text-[9px] px-2 py-0.5 rounded-full font-bold border border-orange-100">
            {booking.Rtable_Status}
          </span>
          <span className="text-[10px] text-gray-400">คิวรอรับบริการ</span>
        </div>
        
        <h3 className="font-bold text-gray-800 text-sm truncate leading-tight mb-1.5">
            {branchName || `สาขา ${booking.BranchID}`}
        </h3>
        
        <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#D94443] animate-pulse" />
            <p className="text-xs text-[#D94443] font-bold truncate">
                {timeLeft}
            </p>
        </div>
      </div>

      {/* Arrow */}
      <div className="pr-1">
        <ChevronRight size={20} className="text-gray-300" />
      </div>
    </div>
  );
}
