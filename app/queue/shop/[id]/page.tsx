"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { GlassCard } from "@/components/ui/GlassCard";
import { Input } from "@/components/ui/Input";
import { BottomNav } from "@/components/ui/BottomNav";
import { ChevronLeft, MapPin, Navigation, Clock, Users, X, CheckCircle, XCircle, Loader2, Calendar, Search } from "lucide-react";

interface Branch {
    row_number: number;
    ShopID: number | string;
    BranchID: number | string;
    BranchName: string;
    BranchLocation: string;
    logo: string;
    BranchCretatedate: string;
    Latitude?: number;
    Longitude?: number;
}

interface BranchWithDistance extends Branch {
    distance?: number;
}

interface TableType {
    RTableTypeID: string;
    RTableTypeDescription: number;
}

interface Table {
    RTableID: number;
    RTableNo: string | number;
    BranchID: number;
    RTableTypeID: string;
    RTableStatus: string;
}

interface Reservation {
    row_number: number;
    Rtable_RID: number;
    CustomerID: number;
    BranchID: number;
    RTableTypeID: string;
    Rtable_R_Date: string;
    Rtable_R_Time: string;
    Rtable_Status: string;
}

interface TimeSlot {
    time: string;
    label: string;
    isNextDay: boolean;
}

// Haversine formula to calculate distance between two points
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Format distance for display
function formatDistance(km: number): string {
    if (km < 1) {
        return `${Math.round(km * 1000)} ม.`;
    }
    return `${km.toFixed(1)} กม.`;
}

export default function BranchSelectionPage() {
    const params = useParams();
    const router = useRouter();
    const { id } = params;
    const [branches, setBranches] = useState<BranchWithDistance[]>([]);
    const [loading, setLoading] = useState(true);
    const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>("");

    // Modal state
    const [showTimeModal, setShowTimeModal] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState<BranchWithDistance | null>(null);
    const [selectedTime, setSelectedTime] = useState<string>("");
    const [numberOfPeople, setNumberOfPeople] = useState<number>(1);
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);
    const [branchTables, setBranchTables] = useState<Table[]>([]);
    const [loadingEstimate, setLoadingEstimate] = useState(false);

    // Table availability state
    const [tableTypes, setTableTypes] = useState<TableType[]>([]);
    const [tables, setTables] = useState<Table[]>([]);
    const [allTables, setAllTables] = useState<Table[]>([]);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [checkingTables, setCheckingTables] = useState(false);
    const [tableAvailability, setTableAvailability] = useState<{ available: boolean; tableType: string; message: string } | null>(null);

    // Table type images mapping
    const tableTypeImages: { [key: string]: { image: string; label: string } } = {
        'A': { image: '/images/โต๊ะ-2-คน_0.png', label: '2 คน' },
        'B': { image: '/images/โต๊ะ-4-คน_0.png', label: '4 คน' },
        'C': { image: '/images/โต๊ะ-6-คน_0.png', label: '6 คน' }
    };

    // Get available tables count for a branch by type
    const getAvailableTablesForBranch = (branchId: number | string): { 
        total: number; 
        free: number;
        byType: { type: string; total: number; free: number }[];
    } => {
        const branchTables = allTables.filter(t => t.BranchID === Number(branchId));
        const freeTables = branchTables.filter(t => t.RTableStatus.toLowerCase() === 'free');
        
        // Group by type
        const types = ['A', 'B', 'C'];
        const byType = types.map(type => {
            const typeTables = branchTables.filter(t => t.RTableTypeID === type);
            const typeFree = typeTables.filter(t => t.RTableStatus.toLowerCase() === 'free');
            return { type, total: typeTables.length, free: typeFree.length };
        }).filter(t => t.total > 0);

        return { total: branchTables.length, free: freeTables.length, byType };
    };

    // Generate time slots (10:00 - 05:00 next day)
    const generateTimeSlots = (): TimeSlot[] => {
        const slots: TimeSlot[] = [];
        // เวลา 10:00 - 23:00 (วันนี้)
        for (let hour = 12; hour <= 23; hour++) {
            slots.push({
                time: `${hour.toString().padStart(2, '0')}:00`,
                label: `${hour.toString().padStart(2, '0')}:00 น.`,
                isNextDay: false
            });
        }
        // เวลา 00:00 - 05:00 (วันถัดไป)
        for (let hour = 0; hour <= 3; hour++) {
            slots.push({
                time: `${hour.toString().padStart(2, '0')}:00`,
                label: `${hour.toString().padStart(2, '0')}:00 น.`,
                isNextDay: true
            });
        }
        return slots;
    };

    // Get booking date based on selected time
    const getBookingDate = (time: string): string => {
        const hour = parseInt(time.split(':')[0], 10);
        const today = new Date();
        
        // ถ้าเลือกเวลา 00:00 - 05:00 ให้ใช้วันถัดไป
        if (hour >= 0 && hour <= 5) {
            const tomorrow = new Date(today);
            tomorrow.setDate(today.getDate() + 1);
            return tomorrow.toISOString().split('T')[0];
        }
        
        return today.toISOString().split('T')[0];
    };

    // Format date to match API (d/m/yyyy)
    const formatApiDate = (date: Date): string => {
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    // Check if a time slot is fully booked for the required table type
    const isTimeSlotFullyBooked = (slotTime: string, isNextDay: boolean): boolean => {
        if (!selectedBranch) return false;

        // Determine allowed types based on number of people
        // 1=A, 2=A+B, 3=B, 4=B+C, 5-6=C
        const allowedTypes = numberOfPeople === 1 ? ['A'] : numberOfPeople === 2 ? ['A', 'B'] : numberOfPeople === 3 ? ['B'] : numberOfPeople === 4 ? ['B', 'C'] : ['C'];
        
        // Determine the date for this slot
        const now = new Date();
        let targetDate = new Date(now);
        if (isNextDay) {
            targetDate.setDate(now.getDate() + 1);
        }
        
        const dateStr = formatApiDate(targetDate);
        
        // Check if ALL allowed types are full
        return allowedTypes.every(type => {
            // Get total tables of this type in this branch
            const totalTables = allTables.filter(
                t => t.BranchID === Number(selectedBranch.BranchID) && t.RTableTypeID === type
            ).length;

            if (totalTables === 0) return true; // No tables of this type exist

            // Count reservations
            const bookedCount = reservations.filter(r => 
                r.BranchID === Number(selectedBranch.BranchID) &&
                r.RTableTypeID === type &&
                r.Rtable_R_Date === dateStr &&
                r.Rtable_R_Time === slotTime &&
                r.Rtable_Status !== 'Cancle'
            ).length;

            return bookedCount >= totalTables;
        });
    };

    // Check if time slot is disabled (past time)
    const isTimeSlotDisabled = (slotTime: string, isNextDay: boolean): boolean => {
        const now = new Date();
        const currentHour = now.getHours();
        const slotHour = parseInt(slotTime.split(':')[0], 10);
        
        // เวลาพรุ่งนี้ (วันถัดไป) ไม่ disable
        if (isNextDay) return false;
        
        // เวลาวันนี้ ต้องยังไม่ผ่าน
        return slotHour <= currentHour;
    };

    const timeSlots = generateTimeSlots();

    // Fetch table types and all tables on mount
    useEffect(() => {
        const fetchTableTypes = async () => {
            try {
                const res = await fetch('https://n8n.jmtnetwork.co.th/webhook/hk/table-type');
                const data = await res.json();
                setTableTypes(data);
            } catch (error) {
                console.error('Failed to fetch table types', error);
            }
        };

        const fetchAllTables = async () => {
            try {
                const res = await fetch('https://n8n.jmtnetwork.co.th/webhook/hk/table-all');
                const data = await res.json();
                setAllTables(data);
            } catch (error) {
                console.error('Failed to fetch all tables', error);
            }
        };

        const fetchReservations = async () => {
            try {
                const res = await fetch('https://n8n.jmtnetwork.co.th/webhook/hk/reserve');
                const data = await res.json();
                setReservations(data);
            } catch (error) {
                console.error('Failed to fetch reservations', error);
            }
        };

        fetchTableTypes();
        fetchAllTables();
        fetchReservations();
    }, []);

    // Get required table type based on number of people
    const getRequiredTableType = (people: number): string => {
        // A = 2 people, B = 4 people, C = 6 people
        if (people <= 2) return 'A';
        if (people <= 4) return 'B';
        return 'C';
    };

    // Check table availability when branch is selected
    const checkTableAvailability = async (branchId: number | string) => {
        setCheckingTables(true);
        setTableAvailability(null);
        try {
            const res = await fetch(`https://n8n.jmtnetwork.co.th/webhook/hk/table-list?branchid=${branchId}`);
            const data: Table[] = await res.json();
            setTables(data);

            const requiredType = getRequiredTableType(numberOfPeople);
            const availableTables = data.filter(
                t => t.RTableTypeID === requiredType && t.RTableStatus.toLowerCase() === 'free'
            );

            if (availableTables.length > 0) {
                const typeInfo = tableTypes.find(t => t.RTableTypeID === requiredType);
                setTableAvailability({
                    available: true,
                    tableType: requiredType,
                    message: `มีโต๊ะว่าง ${availableTables.length} โต๊ะ (โต๊ะ ${requiredType} รองรับ ${typeInfo?.RTableTypeDescription || '?'} คน)`
                });
            } else {
                setTableAvailability({
                    available: false,
                    tableType: requiredType,
                    message: `ไม่มีโต๊ะว่างสำหรับ ${numberOfPeople} คน`
                });
            }
        } catch (error) {
            console.error('Failed to check table availability', error);
            setTableAvailability({
                available: false,
                tableType: '',
                message: 'ไม่สามารถตรวจสอบโต๊ะได้'
            });
        } finally {
            setCheckingTables(false);
        }
    };

    // Re-check availability and reset table when number of people changes
    useEffect(() => {
        if (selectedBranch && showTimeModal) {
            checkTableAvailability(selectedBranch.BranchID);
            // Reset selected table if it's no longer allowed for new number of people
            if (selectedTable) {
                // 1=A, 2=A+B, 3=B, 4=B+C, 5-6=C
                const allowedTypes = numberOfPeople === 1 ? ['A'] : numberOfPeople === 2 ? ['A', 'B'] : numberOfPeople === 3 ? ['B'] : numberOfPeople === 4 ? ['B', 'C'] : ['C'];
                if (!allowedTypes.includes(selectedTable.RTableTypeID)) {
                    setSelectedTable(null);
                }
            }
        }
    }, [numberOfPeople]);

    const handleOpenTimeModal = (branch: BranchWithDistance) => {
        setSelectedBranch(branch);
        setSelectedTime("");
        setNumberOfPeople(1);
        setSelectedTable(null);
        setTableAvailability(null);
        setLoadingEstimate(true);
        
        // Get tables for this branch
        const tablesForBranch = allTables.filter(t => t.BranchID === Number(branch.BranchID));
        setBranchTables(tablesForBranch);
        
        // Show modal immediately
        setShowTimeModal(true);
        checkTableAvailability(branch.BranchID);
        
        // Get estimated waiting time in background
        fetch('https://n8n.jmtnetwork.co.th/webhook/hk/estimate-waiting-time')
            .then(res => res.json())
            .then(data => {
                (window as any).estimatedWaitTime = data;
                setLoadingEstimate(false);
            })
            .catch(error => {
                console.error('Failed to get estimated waiting time', error);
                (window as any).estimatedWaitTime = null;
                setLoadingEstimate(false);
            });
    };

    const handleConfirmBooking = async () => {
        if (selectedBranch && selectedTime && numberOfPeople >= 1 && selectedTable) {
            try {
                // Use cached estimated waiting time from modal open
                const waitTimeData = (window as any).estimatedWaitTime;
                
                // Extract waiting time for selected table type
                const tableTypeKey = selectedTable.RTableTypeID === 'A' ? 'Type_A_2persons' : 
                                   selectedTable.RTableTypeID === 'B' ? 'Type_B_4persons' : 
                                   'Type_C_6persons';
                
                const nextSlot = waitTimeData?.output?.next_available_slots?.[tableTypeKey];
                let estimatedTime = 'ไม่สามารถคำนวณได้';
                
                if (nextSlot) {
                    // Add 7 hours to earliest_time
                    const [hours, minutes] = nextSlot.earliest_time.split(':');
                    const adjustedHours = (parseInt(hours) + 7) % 24;
                    const adjustedTime = `${adjustedHours.toString().padStart(2, '0')}:${minutes}`;
                    estimatedTime = `${nextSlot.wait_minutes} นาที (โต๊ะว่าง ${adjustedTime})`;
                }
                
                const bookingDate = getBookingDate(selectedTime);
                const tableLabel = tableTypeImages[selectedTable.RTableTypeID]?.label || selectedTable.RTableTypeID;
                
                // Navigate to confirmation or submit booking
                alert(`จองสำเร็จ!\nสาขา: ${selectedBranch.BranchName}\nวันที่: ${bookingDate}\nเวลา: ${selectedTime}\nจำนวน: ${numberOfPeople} คน\nโต๊ะ: ${selectedTable.RTableNo} (${tableLabel})\nคาดว่าจะได้กินประมาน: ${estimatedTime}`);
                setShowTimeModal(false);
                router.push('/');
            } catch (error) {
                console.error('Failed to get estimated waiting time', error);
                const bookingDate = getBookingDate(selectedTime);
                const tableLabel = tableTypeImages[selectedTable.RTableTypeID]?.label || selectedTable.RTableTypeID;
                
                alert(`จองสำเร็จ!\nสาขา: ${selectedBranch.BranchName}\nวันที่: ${bookingDate}\nเวลา: ${selectedTime}\nจำนวน: ${numberOfPeople} คน\nโต๊ะ: ${selectedTable.RTableNo} (${tableLabel})`);
                setShowTimeModal(false);
                router.push('/');
            }
        }
    };

    // Get user location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lon: position.coords.longitude
                    });
                },
                (error) => {
                    console.error("Geolocation error:", error);
                    setLocationError("ไม่สามารถระบุตำแหน่งได้");
                }
            );
        } else {
            setLocationError("เบราว์เซอร์ไม่รองรับ Geolocation");
        }
    }, []);

    // Fetch branches and sort by distance
    useEffect(() => {
        if (!id) return;

        const fetchBranches = async () => {
            try {
                const res = await fetch(`https://n8n.jmtnetwork.co.th/webhook/hk/branch-list?shopid=${id}`);
                const data = await res.json();

                if (Array.isArray(data)) {
                    let branchesWithDistance: BranchWithDistance[] = data.map((branch: Branch) => {
                        if (userLocation && branch.Latitude && branch.Longitude) {
                            return {
                                ...branch,
                                distance: calculateDistance(
                                    userLocation.lat,
                                    userLocation.lon,
                                    branch.Latitude,
                                    branch.Longitude
                                )
                            };
                        }
                        return branch;
                    });

                    // Sort by distance (nearest first)
                    branchesWithDistance.sort((a, b) => {
                        if (a.distance === undefined) return 1;
                        if (b.distance === undefined) return -1;
                        return a.distance - b.distance;
                    });

                    setBranches(branchesWithDistance);
                } else {
                    console.error("API returned non-array data:", data);
                    setBranches([]);
                }
            } catch (error) {
                console.error("Failed to fetch branches", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBranches();
    }, [id, userLocation]);

    return (
        <div className="min-h-screen pb-32 bg-[#F9F9FB]">
            {/* Header with Back Button */}
            {/* Header with Back Button */}
            <div className="sticky top-0 z-50 relative h-[100px] rounded-b-[32px] overflow-hidden shadow-sm">
                <div className="absolute inset-0">
                    <img src="/images/header-app.png" alt="Header Background" className="w-full h-full object-cover" />
                </div>
                {/* Gradient Overlay for text readability */}
                <div className="absolute inset-0  from-black/30 to-transparent pointer-events-none" />

                <div className="relative z-10 px-6 pt-8 flex items-center gap-4">
                    <button
                        onClick={() => router.back()}
                        className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <h1 className="text-xl font-bold text-white shadow-sm text-center">
                            เลือกสาขา {userLocation && <span className="text-sm font-normal opacity-80">(ใกล้คุณ)</span>}
                        </h1>
                </div>
            </div>

            <div className="px-6 pt-6 space-y-4">
                <Input
                    icon={Search}
                    placeholder="ค้นหาสาขา"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    containerClassName="mb-2"
                />
                {loading ? (
                    <div className="text-center py-10 text-gray-400">Loading branches...</div>
                ) : branches.length === 0 ? (
                    <div className="text-center py-10 text-gray-400">ไม่พบข้อมูลสาขา</div>
                ) : (
                    branches
                        .filter(b => b.BranchName.toLowerCase().includes(searchTerm.trim().toLowerCase()))
                        .map((branch) => (
                        <GlassCard key={branch.BranchID} className="!p-0 overflow-hidden flex flex-col animate-fade-in-up">
                            <div className="p-4 flex gap-4 items-start">
                                <div className="w-20 h-20 rounded-[16px] border border-gray-100 overflow-hidden flex-shrink-0 bg-white shadow-sm place-items-center flex justify-center">
                                    <img src={branch.logo} alt={branch.BranchName} className="w-full h-full object-contain" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-start justify-between gap-2">
                                        <h3 className="font-bold text-gray-800 text-lg leading-tight">{branch.BranchName}</h3>
                                        {branch.distance !== undefined && (
                                            <span className="flex items-center gap-1 text-xs text-[#D94443] bg-red-50 px-2 py-1 rounded-full whitespace-nowrap">
                                                <Navigation size={10} />
                                                {formatDistance(branch.distance)}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-start gap-1.5 text-xs text-gray-500 mb-2">
                                        <MapPin size={14} className="mt-0.5 text-[#D94443] flex-shrink-0" />
                                        <a
                                            href={branch.BranchLocation}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="hover:text-[#D94443] underline decoration-dotted line-clamp-1"
                                        >
                                            ดูแผนที่สาขา
                                        </a>
                                    </div>

                                    {/* Table availability by type */}
                                    {(() => {
                                        const tableInfo = getAvailableTablesForBranch(branch.BranchID);
                                        if (tableInfo.total === 0) return null;
                                        return (
                                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                                                {tableInfo.byType.map(({ type, free, total }) => (
                                                    <div 
                                                        key={type}
                                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${free > 0 ? 'bg-green-50' : 'bg-gray-100'}`}
                                                    >
                                                        <img 
                                                            src={tableTypeImages[type]?.image} 
                                                            alt={tableTypeImages[type]?.label}
                                                            className="w-5 h-5 object-contain"
                                                        />
                                                        <span className={`text-[10px] font-medium ${free > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                                            {free}/{total}
                                                        </span>
                                                    </div>
                                                ))}
                                                {tableInfo.free === 0 && (
                                                    <span className="flex items-center gap-1 text-[10px] text-red-500">
                                                        <XCircle size={10} />
                                                        เต็ม
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>

                            <div className="px-4 pb-4">
                                {(() => {
                                    const tableInfo = getAvailableTablesForBranch(branch.BranchID);
                                    const isAvailable = tableInfo.total === 0 || tableInfo.free > 0;
                                    return (
                                        <button 
                                            onClick={() => isAvailable && handleOpenTimeModal(branch)}
                                            disabled={!isAvailable}
                                            className={`w-full py-3 rounded-[16px] font-bold text-sm shadow-md transition-all ${isAvailable 
                                                ? 'bg-[#D94443] text-white shadow-red-200 hover:bg-[#c63534] active:scale-[0.98]' 
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                                        >
                                            {isAvailable ? 'จองคิวสาขานี้' : 'โต๊ะเต็ม'}
                                        </button>
                                    );
                                })()}
                            </div>
                        </GlassCard>
                    ))
                )}
            </div>

            {/* Time Selection Modal */}
            {showTimeModal && selectedBranch && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end justify-center animate-fade-in">
                    <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 pb-24 animate-slide-up max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">จองคิว</h2>
                                <p className="text-sm text-gray-500">{selectedBranch.BranchName}</p>
                            </div>
                            <button
                                onClick={() => setShowTimeModal(false)}
                                className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Table Availability Status */}
                        <div className="mb-6">
                            {checkingTables ? (
                                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl">
                                    <Loader2 size={18} className="animate-spin text-gray-400" />
                                    <span className="text-sm text-gray-500">กำลังตรวจสอบโต๊ะว่าง...</span>
                                </div>
                            ) : tableAvailability ? (
                                <div className={`flex items-center gap-2 p-3 rounded-xl ${tableAvailability.available ? 'bg-green-50' : 'bg-red-50'}`}>
                                    {tableAvailability.available ? (
                                        <CheckCircle size={18} className="text-green-500" />
                                    ) : (
                                        <XCircle size={18} className="text-red-500" />
                                    )}
                                    <span className={`text-sm ${tableAvailability.available ? 'text-green-700' : 'text-red-700'}`}>
                                        {tableAvailability.message}
                                    </span>
                                </div>
                            ) : null}
                        </div>

                        {/* Number of People Selection */}
                        <div className="mb-6">
                            <div className="flex items-center gap-2 mb-3">
                                <Users size={18} className="text-[#D94443]" />
                                <span className="font-semibold text-gray-700">จำนวนคน <span className="text-red-500">*</span></span>
                                <span className="text-xs text-gray-400">(สูงสุด 6 คน)</span>
                            </div>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5, 6].map((num) => (
                                    <button
                                        key={num}
                                        onClick={() => setNumberOfPeople(num)}
                                        className={`flex-1 py-3 rounded-[12px] text-sm font-bold transition-all ${numberOfPeople === num
                                            ? "bg-[#D94443] text-white shadow-md shadow-red-200"
                                            : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Time Selection */}
                        <div className="mb-6">
                            <div className="flex items-center gap-2 mb-3">
                                <Clock size={18} className="text-[#D94443]" />
                                <span className="font-semibold text-gray-700">เลือกเวลา</span>
                                <span className="text-xs text-gray-400">(เปิดถึงตี 5)</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2 max-h-[200px] overflow-y-auto pr-1">
                                {timeSlots.map((slot) => {
                                    const isPast = isTimeSlotDisabled(slot.time, slot.isNextDay);
                                    const isFull = !isPast && isTimeSlotFullyBooked(slot.time, slot.isNextDay);
                                    const isDisabled = isPast || isFull;

                                    return (
                                        <button
                                            key={`${slot.time}-${slot.isNextDay}`}
                                            onClick={() => !isDisabled && setSelectedTime(slot.time)}
                                            disabled={isDisabled}
                                            className={`py-2.5 rounded-[12px] text-sm font-medium transition-all relative overflow-hidden ${isPast
                                                ? "bg-gray-100 text-gray-300 cursor-not-allowed line-through"
                                                : isFull
                                                    ? "bg-red-50 text-red-300 cursor-not-allowed border border-red-100"
                                                    : selectedTime === slot.time
                                                        ? "bg-[#D94443] text-white shadow-md shadow-red-200"
                                                        : slot.isNextDay 
                                                            ? "bg-blue-50 text-blue-600 hover:bg-blue-100"
                                                            : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                                }`}
                                        >
                                            {slot.label}
                                            {isFull && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-red-50/90 backdrop-blur-[1px]">
                                                    <span className="text-[10px] font-bold text-red-500 transform -rotate-12 border border-red-500 px-1 rounded bg-white">
                                                        เต็ม
                                                    </span>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Table Selection */}
                        <div className="mb-6">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">🪑</span>
                                    <span className="font-semibold text-gray-700">เลือกโต๊ะ <span className="text-red-500">*</span></span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {selectedTable && (
                                        <span className="text-sm bg-[#D94443] text-white px-3 py-1 rounded-full">
                                            เลือก #{selectedTable.RTableNo}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Estimated Waiting Time Display */}
                            <div className="mb-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                <div className="flex items-center gap-2 mb-3">
                                    <Clock size={16} className="text-blue-600" />
                                    <span className="text-sm font-medium text-blue-800">ประมาณเวลารอ</span>
                                </div>
                                
                                {loadingEstimate ? (
                                    <div className="flex items-center gap-2 text-sm text-blue-600">
                                        <Loader2 size={16} className="animate-spin" />
                                        <span>กำลังคำนวณ...</span>
                                    </div>
                                ) : (window as any).estimatedWaitTime ? (
                                    <div className="grid grid-cols-1 gap-2">
                                        {(() => {
                                            const waitTimeData = (window as any).estimatedWaitTime;
                                            const tableTypes = [
                                                { key: 'Type_A_2persons', label: 'โต๊ะ 2 คน', type: 'A' },
                                                { key: 'Type_B_4persons', label: 'โต๊ะ 4 คน', type: 'B' },
                                                { key: 'Type_C_6persons', label: 'โต๊ะ 6 คน', type: 'C' }
                                            ];
                                            
                                            return tableTypes.map(({ key, label, type }) => {
                                                const nextSlot = waitTimeData?.output?.next_available_slots?.[key];
                                                const isAllowed = numberOfPeople === 1 ? type === 'A' : 
                                                               numberOfPeople === 2 ? ['A', 'B'].includes(type) :
                                                               numberOfPeople === 3 ? type === 'B' :
                                                               numberOfPeople === 4 ? ['B', 'C'].includes(type) :
                                                               type === 'C';
                                                
                                                if (!isAllowed) return null;
                                                
                                                if (nextSlot) {
                                                    // Add 7 hours to earliest_time
                                                    const [hours, minutes] = nextSlot.earliest_time.split(':');
                                                    const adjustedHours = (parseInt(hours)) % 24;
                                                    const adjustedTime = `${adjustedHours.toString().padStart(2, '0')}:${minutes}`;
                                                    
                                                    return (
                                                        <div key={key} className="flex items-center justify-between text-sm">
                                                            <span className="text-blue-700">{label}</span>
                                                            <span className="text-blue-600">
                                                                <span className="font-bold">{nextSlot.wait_minutes} นาที</span>
                                                                <span className="text-xs text-blue-500 ml-1">(โต๊ะว่าง {adjustedTime})</span>
                                                            </span>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div key={key} className="flex items-center justify-between text-sm">
                                                        <span className="text-blue-700">{label}</span>
                                                        <span className="text-blue-500">ไม่สามารถคำนวณได้</span>
                                                    </div>
                                                );
                                            });
                                        })()}
                                    </div>
                                ) : (
                                    <div className="text-sm text-blue-600">
                                        ไม่สามารถคำนวณได้
                                    </div>
                                )}
                            </div>
                            
                            {/* Group tables by type - horizontal scroll */}
                            {['A', 'B', 'C'].map(type => {
                                // เงื่อนไขเลือกโต๊ะตามจำนวนคน: 1=A, 2=A+B, 3=B, 4=B+C, 5-6=C
                                const allowedTypes = numberOfPeople === 1 ? ['A'] : numberOfPeople === 2 ? ['A', 'B'] : numberOfPeople === 3 ? ['B'] : numberOfPeople === 4 ? ['B', 'C'] : ['C'];
                                if (!allowedTypes.includes(type)) return null;
                                
                                const typeTables = branchTables.filter(t => t.RTableTypeID === type);
                                // If time is selected, show all tables (since we already checked total availability).
                                // If no time selected, show currently free tables.
                                const freeTables = selectedTime 
                                    ? typeTables 
                                    : typeTables.filter(t => t.RTableStatus.toLowerCase() === 'free');
                                
                                if (typeTables.length === 0) return null;
                                
                                return (
                                    <div key={type} className="mb-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <img 
                                                    src={tableTypeImages[type]?.image} 
                                                    alt={tableTypeImages[type]?.label}
                                                    className="w-5 h-5 object-contain"
                                                />
                                                <span className="text-sm font-medium text-gray-600">
                                                    {tableTypeImages[type]?.label}
                                                </span>
                                            </div>
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${freeTables.length > 0 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                ว่าง {freeTables.length}/{typeTables.length}
                                            </span>
                                        </div>
                                        
                                        {/* Horizontal scroll container */}
                                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                            {freeTables.length === 0 ? (
                                                <div className="flex-shrink-0 px-4 py-3 bg-gray-50 rounded-xl text-gray-400 text-sm">
                                                    ไม่มีโต๊ะว่าง
                                                </div>
                                            ) : (
                                                freeTables.map(table => {
                                                    const isSelected = selectedTable?.RTableID === table.RTableID;
                                                    return (
                                                        <button
                                                            key={table.RTableID}
                                                            onClick={() => setSelectedTable(table)}
                                                            className={`flex-shrink-0 relative px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                                                                isSelected
                                                                    ? "bg-[#D94443] text-white shadow-md shadow-red-200"
                                                                    : "bg-green-50 text-green-600 hover:bg-green-100 border border-green-200"
                                                            }`}
                                                        >
                                                            <span className="font-bold">#{table.RTableNo}</span>
                                                            {isSelected && <CheckCircle size={12} />}
                                                        </button>
                                                    );
                                                })
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Confirm Button */}
                        <button
                            onClick={handleConfirmBooking}
                            disabled={!selectedTime || numberOfPeople < 1 || !selectedTable}
                            className={`w-full py-4 rounded-[16px] font-bold text-base transition-all ${selectedTime && numberOfPeople >= 1 && selectedTable
                                ? "bg-[#D94443] text-white shadow-lg shadow-red-200 hover:bg-[#c63534] active:scale-[0.98]"
                                : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                }`}
                        >
                            {!selectedTable
                                ? "กรุณาเลือกโต๊ะ"
                                : selectedTime && numberOfPeople >= 1
                                    ? `ยืนยันจอง โต๊ะ #${selectedTable.RTableNo} - ${getBookingDate(selectedTime)} ${selectedTime} น.`
                                    : "กรุณาเลือกเวลา"
                            }
                        </button>
                    </div>
                </div>
            )}

            <BottomNav />
        </div>
    );
}
