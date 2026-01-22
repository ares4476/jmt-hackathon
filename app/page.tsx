"use client";
import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { BottomNav } from "@/components/ui/BottomNav";
import { BookingCard } from "@/components/ui/BookingCard";
import { ChevronRight, Gift, Coins, Clock, MapPin, Calendar } from "lucide-react";
import Link from "next/link";

import { useRouter } from "next/navigation";

interface Restaurant {
  id: string | number;
  name: string;
  image: string;
  category: string;
  rating: string | number;
}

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

export default function HomePage() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [myBooking, setMyBooking] = useState<Booking | null>(null);
  const [branchName, setBranchName] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<string>("");

  const handleBookRestaurant = (restaurant: Restaurant) => {
    window.location.href = `/queue/shop/${restaurant.id}`;
  };

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await fetch("https://n8n.jmtnetwork.co.th/webhook/hk/shop-list");
        const data = await res.json();
        setRestaurants(data);
      } catch (error) {
        console.error("Failed to fetch restaurants", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchMyBooking = async () => {
      try {
        const res = await fetch("https://n8n.jmtnetwork.co.th/webhook/hk/mybook");
        const data = await res.json();
        // Handle if data is object or array (just in case)
        const booking = Array.isArray(data) ? data[0] : data;
        
        if (booking && booking.Rtable_Status === "Pending") {
          setMyBooking(booking);
          
          // Fetch branch details (Assuming ShopID 209 for Suki Teenoi)
          try {
            const branchRes = await fetch("https://n8n.jmtnetwork.co.th/webhook/hk/branch-list?shopid=209");
            const branchData = await branchRes.json();
            
            if (Array.isArray(branchData)) {
              const branch = branchData.find((b: any) => Number(b.BranchID) === Number(booking.BranchID));
              if (branch) {
                setBranchName(branch.BranchName);
              }
            }
          } catch (branchError) {
            console.error("Failed to fetch branch details", branchError);
          }
        }
      } catch (error) {
        console.error("Failed to fetch my booking", error);
      }
    };

    fetchRestaurants();
    fetchMyBooking();
  }, []);

  // Countdown timer logic
  useEffect(() => {
    if (!myBooking) return;

    const calculateTimeLeft = () => {
      const [day, month, year] = myBooking.Rtable_R_Date.split('/').map(Number);
      const [hour, minute] = myBooking.Rtable_R_Time.split(':').map(Number);
      
      const bookingTime = new Date(year, month - 1, day, hour, minute);
      const now = new Date();
      
      const diff = bookingTime.getTime() - now.getTime();
      
      if (diff <= 0) {
        setTimeLeft("ถึงเวลาจองแล้ว");
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      
      if (days > 0) {
        setTimeLeft(`อีก ${days} วัน ${hours} ชม. ${minutes} นาที`);
      } else if (hours > 0) {
        setTimeLeft(`อีก ${hours} ชม. ${minutes} นาที`);
      } else {
        setTimeLeft(`อีก ${minutes} นาที`);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000); // Update every minute

    return () => clearInterval(timer);
  }, [myBooking]);

  // Get first 4 restaurants for display
  const displayRestaurants = Array.isArray(restaurants) ? restaurants.slice(0, 4) : [];

  return (
    <div className="min-h-screen pb-32 bg-[#F9F9FB]">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#D94443] to-[#c63534] rounded-b-[32px] pt-12 pb-8 px-6">
        <div className="max-w-md mx-auto">
          {/* Profile Section */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md overflow-hidden border-2 border-white/30">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=user123"
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="text-white/80 text-sm">สวัสดี</p>
              <h1 className="text-white font-bold text-lg">นาย อนพัทย์ แสงเดือน</h1>
            </div>
          </div>

          {/* Credit Card */}
          <div className="bg-gradient-to-r from-amber-100 to-amber-50 rounded-[20px] p-4 flex justify-between items-center shadow-lg">
            <span className="text-gray-700 font-medium">เครดิตสะสม</span>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center">
                <Coins size={14} className="text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">฿0</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 max-w-md mx-auto">
        {/* My Booking Card */}
        {myBooking && (
          <div className="mt-6">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">📅</span>
                <h2 className="text-base font-bold text-gray-800">การจองของฉัน</h2>
              </div>
            </div>
            
            <BookingCard 
              booking={myBooking}
              branchName={branchName}
              timeLeft={timeLeft}
              onClick={() => router.push(`/queue/booking/${myBooking.Rtable_RID}`)}
            />
          </div>
        )}

        {/* Restaurant Queue Section */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🍜</span>
              <h2 className="text-lg font-bold text-gray-800">จองคิวร้านอาหาร</h2>
            </div>
            <Link
              href="/queue/dashboard"
              className="flex items-center gap-1 text-[#D94443] text-sm font-medium hover:underline"
            >
              ดูทั้งหมด
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Restaurant Horizontal Scroll */}
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {loading ? (
              <div className="text-gray-400 py-6 w-full text-center">Loading...</div>
            ) : (
              displayRestaurants.map((restaurant) => (
                <button
                  key={restaurant.id}
                  onClick={() => handleBookRestaurant(restaurant)}
                  className="flex-shrink-0 flex flex-col items-center w-24 group"
                >
                  <div className="w-20 h-20 rounded-full bg-white shadow-md overflow-hidden border-2 border-gray-100 group-hover:border-[#D94443] transition-all group-hover:scale-105">
                    <img
                      src={restaurant.image}
                      alt={restaurant.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-700 mt-2 text-center line-clamp-1">
                    {restaurant.name}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Coupons Section */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎟️</span>
              <h2 className="text-lg font-bold text-gray-800">คูปองสำหรับคุณ</h2>
            </div>
            <Link
              href="/queue/my-list"
              className="flex items-center gap-1 text-[#D94443] text-sm font-medium hover:underline"
            >
              ดูทั้งหมด
              <ChevronRight size={16} />
            </Link>
          </div>

          {/* Coupon Cards */}
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            <GlassCard className="!p-0 flex-shrink-0 w-[280px] overflow-hidden bg-gradient-to-br from-orange-500 to-red-500">
              <div className="p-4 flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-white/20 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1555126634-323283e090fa?w=200"
                    alt="Food"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white text-lg">อาหาร</h3>
                  <div className="mt-2 bg-white rounded-full px-4 py-1.5 inline-block">
                    <span className="text-[#D94443] font-bold text-sm">ส่วนลด ฿20</span>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="!p-0 flex-shrink-0 w-[280px] overflow-hidden bg-gradient-to-br from-pink-500 to-rose-500">
              <div className="p-4 flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-white/20 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200"
                    alt="Drinks"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-white text-lg">เครื่องดื่ม</h3>
                  <div className="mt-2 bg-white rounded-full px-4 py-1.5 inline-block">
                    <span className="text-pink-500 font-bold text-sm">ส่วนลด ฿15</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Credit Activities Section */}
        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                <Coins size={18} className="text-amber-500" />
              </div>
              <h2 className="text-lg font-bold text-gray-800">กิจกรรมสะสมเครดิต</h2>
            </div>
            <button className="flex items-center gap-1 text-[#D94443] text-sm font-medium hover:underline">
              ดูทั้งหมด
              <ChevronRight size={16} />
            </button>
          </div>

          <GlassCard className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <Gift size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800">จองคิว รับเครดิต</h3>
                <p className="text-sm text-gray-500">จองคิวร้านอาหารรับเครดิต 10 บาท</p>
              </div>
              <div className="text-right">
                <span className="text-[#D94443] font-bold">+10</span>
                <p className="text-xs text-gray-400">เครดิต</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
