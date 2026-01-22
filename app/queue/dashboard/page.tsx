"use client";
import React, { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { BottomNav } from "@/components/ui/BottomNav";
import { Search, MapPin, Star } from "lucide-react";

interface Restaurant {
    id: string | number;
    name: string;
    image: string;
    category: string;
    rating: string | number;
}

export default function DashboardPage() {
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("ทั้งหมด");
    const [searchQuery, setSearchQuery] = useState("");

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

        fetchRestaurants();
    }, []);

    const categories = ["ทั้งหมด", "ปิ้งย่าง", "ชาบู", "ของหวาน", "อาหารญี่ปุ่น", "พิซซ่า"];

    const filteredRestaurants = restaurants.filter(r => {
        const matchesCategory = selectedCategory === "ทั้งหมด" || r.category === selectedCategory;
        const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    return (
        <div className="min-h-screen pb-32">
            <div className="pt-8 px-6 max-w-md mx-auto">
                {/* Greeting */}
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">จองคิว</h1>
                        <p className="text-gray-500 text-sm">ค้นหาร้านโปรดของคุณ</p>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative mb-8">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="ค้นหาร้านอาหาร..."
                        className="w-full h-12 pl-12 pr-4 rounded-[20px] bg-white border border-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D94443]/20"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Categories */}
                <div className="flex gap-4 overflow-x-auto pb-4 mb-4 scrollbar-hide">
                    {categories.map((cat, i) => (
                        <button
                            key={i}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-5 py-2.5 rounded-[16px] text-sm font-medium whitespace-nowrap transition-colors ${selectedCategory === cat ? "bg-[#D94443] text-white shadow-md shadow-red-200" : "bg-white text-gray-500 hover:bg-gray-50"}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Restaurant List */}
                <div className="space-y-5">
                    {loading ? (
                        <div className="text-center py-10 text-gray-400">Loading...</div>
                    ) : (
                        filteredRestaurants.map((restaurant) => (
                            <RestaurantCard
                                key={restaurant.id}
                                restaurant={restaurant}
                                onBook={() => handleBookRestaurant(restaurant)}
                            />
                        ))
                    )}
                </div>
            </div>

            <BottomNav />
        </div>
    );
}

function RestaurantCard({ restaurant, onBook }: { restaurant: Restaurant; onBook: () => void }) {
    return (
        <GlassCard className="!p-0 overflow-hidden flex flex-col hover:scale-[1.02] transition-transform duration-300">
            <div className="h-40 w-full relative">
                <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Star size={14} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-bold text-gray-800">{restaurant.rating}</span>
                </div>
            </div>
            <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-gray-800">{restaurant.name}</h3>
                </div>
                <button
                    onClick={onBook}
                    className="w-full py-3 rounded-xl bg-gray-50 text-gray-600 font-bold text-sm hover:bg-[#D94443] hover:text-white transition-colors cursor-pointer"
                >
                    จองคิวเลย
                </button>
            </div>
        </GlassCard>
    );
}
