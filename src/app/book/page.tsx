"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Check, ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
    Clock, ShieldCheck, PhoneCall, User, Mail, Building, FileText, Video as VideoIcon
} from "lucide-react";
import * as LucideIcons from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trackPixelEvent, trackCustomPixelEvent, sendCapiEvent } from "@/lib/meta-tracking";

const STEPS = [
    { id: 1, title: "Choose Service" },
    { id: 2, title: "Select Date & Time" },
    { id: 3, title: "Your Details" },
    { id: 4, title: "Confirmation" }
];

const IconMap: Record<string, any> = { ...LucideIcons, Target: LucideIcons.Megaphone, Box: LucideIcons.Film, Sparkles: LucideIcons.Bot, Settings: LucideIcons.Workflow }

function GoogleMeetLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 shrink-0">
      <path d="M22 6L16 11V7C16 6.44772 15.5523 6 15 6H4C3.44772 6 3 6.44772 3 7V17C3 17.5523 3.44772 18 4 18H15C15.5523 18 16 17.5523 16 17V13L22 18V6Z" fill="#34A853" />
      <path d="M4 6H11V18H4C3.44772 18 3 17.5523 3 17V7C3 6.44772 3.44772 6 4 6Z" fill="#EA4335" />
      <path d="M15 6H11V18H15C15.5523 18 16 17.5523 16 17V7C16 6.44772 15.5523 6 15 6Z" fill="#FBBC05" />
      <path d="M22 6L16 11V13L22 18V6Z" fill="#4285F4" />
    </svg>
  );
}

function BookPageContent() {
    const searchParams = useSearchParams();
    const isDirect = searchParams.get('direct') === 'true';
    const [step, setStep] = useState(isDirect ? 2 : 1);
    const [direction, setDirection] = useState(1);
    const [services, setServices] = useState<any[]>([]);
    const [availabilityData, setAvailabilityData] = useState<{
        schedule: any[],
        bookedMeetings: any[]
    }>({ schedule: [], bookedMeetings: [] });
    const [userTimezone, setUserTimezone] = useState('UTC');
    const [gmtOffset, setGmtOffset] = useState('');
    
    // Booking State
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null); // YYYY-MM-DD
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [selectedPlatform, setSelectedPlatform] = useState<string>('Google Meet');

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        company: '',
        phone: '',
        whatsapp: '',
        address: '',
        notes: ''
    });
    
    // UI State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [viewDate, setViewDate] = useState(new Date());

    useEffect(() => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setUserTimezone(tz);
        
        // Calculate GMT offset
        const offset = new Date().getTimezoneOffset();
        const absOffset = Math.abs(offset);
        const hours = Math.floor(absOffset / 60);
        const mins = absOffset % 60;
        const sign = offset <= 0 ? '+' : '-';
        setGmtOffset(`GMT${sign}${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
        
        fetch('/api/frontend')
          .then(res => res.json())
          .then(data => {
            if (data.services) setServices(data.services);
          })
          .catch(console.error);

        fetch('/api/frontend/availability')
          .then(res => res.json())
          .then(data => {
            setAvailabilityData(data);
          })
          .catch(console.error);
    }, []);

    // Auto-select service and pre-fill details from URL
    useEffect(() => {
        const srv = searchParams.get('service');
        const name = searchParams.get('name');
        const email = searchParams.get('email');
        const phone = searchParams.get('phone');
        const multiServices = searchParams.get('services');
        const source = searchParams.get('source');

        if (name || email || phone || multiServices) {
            setFormData(prev => ({
                ...prev,
                name: name || prev.name,
                email: email || prev.email,
                phone: phone || prev.phone,
                notes: multiServices ? `AI Suggested Services: ${multiServices}` : prev.notes
            }));
            
            if (source === 'ai_agent') {
                // If coming from AI agent, we have details and suggested services
                // We'll use the notes to store the suggested services
                // and skip to step 2 (Date Selection)
                setStep(2);
                // Mark a placeholder service if none selected so validation passes
                if (!selectedService) setSelectedService("AI_SUGGESTED");
            }
        }

        if (srv && services.length > 0) {
            const matched = services.find(s => s.bookId === srv || s.id.toString() === srv);
            if (matched) {
                setSelectedService(matched.id.toString());
                if (!isDirect) {
                    setTimeout(() => {
                        const el = document.getElementById(`service-${matched.id}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 500);
                }
            }
        }
    }, [searchParams, services]);

    // Tracking Step Changes
    useEffect(() => {
        trackCustomPixelEvent('BookingStepViewed', { step, stepTitle: STEPS[step-1].title });
    }, [step]);

    // Calendar logic
    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const startOffset = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay();
    const monthName = viewDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    
    const changeMonth = (offset: number) => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1));
        trackCustomPixelEvent('CalendarMonthChanged', { direction: offset > 0 ? 'next' : 'prev' });
    };

    const getAvailableTimesForDate = (dateStr: string) => {
        const slots: string[] = [];
        const date = new Date(dateStr);
        const dayOfWeek = date.getDay();

        const daySchedule = availabilityData.schedule.find(s => s.dayOfWeek === dayOfWeek && s.isActive);
        if (daySchedule) {
            let current = daySchedule.startTime;
            const end = daySchedule.endTime;

            while (current < end) {
                slots.push(current);
                const [h, m] = current.split(':').map(Number);
                const nextM = m + 30;
                const nextH = h + Math.floor(nextM / 60);
                const finalM = nextM % 60;
                current = `${String(nextH).padStart(2, '0')}:${String(finalM).padStart(2, '0')}`;
            }
        }

        const bookedOnThisDay = availabilityData.bookedMeetings.filter(b => b.date === dateStr);
        const bookedTimes = bookedOnThisDay.map(b => b.time);

        return Array.from(new Set(slots))
            .filter(t => !bookedTimes.includes(t))
            .sort();
    };

    const hasAnyAvailability = (dateStr: string) => {
        const date = new Date(dateStr);
        const dayOfWeek = date.getDay();
        return availabilityData.schedule.some(s => s.dayOfWeek === dayOfWeek && s.isActive);
    };

    const submitMeeting = async () => {
        setIsSubmitting(true);
        try {
            const meetingData = {
                ...formData,
                service: getSelectedServiceName(),
                date: selectedDateStr,
                time: selectedTime,
                timezone: userTimezone,
                platform: selectedPlatform
            };

            const res = await fetch('/api/frontend/meetings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(meetingData)
            });

            if (res.ok) {
                // TRACK LEAD SUBMISSION (Pixel + CAPI)
                const eventId = 'lead_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
                
                trackPixelEvent('Lead', { 
                    content_name: meetingData.service,
                    status: 'PENDING',
                    event_id: eventId
                });
                
                sendCapiEvent('Lead', {
                    email: formData.email,
                    phone: formData.phone,
                    name: formData.name,
                    address: formData.address
                }, { 
                    service: meetingData.service,
                    event_id: eventId
                });
                
                setStep(4);
            } else {
                const err = await res.json();
                alert(err.error || "Failed to schedule meeting.");
            }
        } catch (error) {
            console.error(error);
            alert("Failed to schedule meeting. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const nextStep = () => {
        if (step === 1 && !selectedService) return;
        if (step === 2 && (!selectedDateStr || !selectedTime)) return;
        if (step === 3) {
            if (!formData.name || !formData.email || !formData.phone || !formData.address) {
                alert("Please fill in all mandatory fields: Name, Email, Phone, and Address.");
                return;
            }
        }
        
        setDirection(1);
        if (step === 3) {
            submitMeeting();
            return;
        }
        setStep(prev => prev + 1);
    };

    const prevStep = () => {
        setDirection(-1);
        setStep(prev => prev - 1);
    };

    const slideVariants = {
        enter: (dir: number) => ({ x: dir > 0 ? 50 : -50, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: number) => ({ x: dir > 0 ? -50 : 50, opacity: 0 })
    };

    const getSelectedServiceName = () => {
        if (selectedService === "AI_SUGGESTED") return formData.notes.replace('AI Suggested Services: ', '');
        return services.find(s => s.id.toString() === selectedService)?.title || "Selected Service";
    };
    
    const formatDisplayDate = (dateStr: string) => {
        if (!dateStr) return "";
        // Appending T12:00:00 prevents the YYYY-MM-DD string from being parsed as
        // UTC midnight, which would shift the visible date back one day in UTC- timezones.
        return new Date(dateStr + 'T12:00:00').toLocaleDateString('default', {
            month: 'long', day: 'numeric', year: 'numeric'
        });
    };

    const formatDisplayTime = (timeStr: string) => {
        if (!timeStr) return "";
        const [hours, minutes] = timeStr.split(':');
        const h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayH = h % 12 || 12;
        return `${displayH}:${minutes} ${ampm}`;
    };

    return (
        <main className="bg-[#05060F] min-h-screen text-white w-full relative selection:bg-[var(--color-primary)]/30">
            <Navbar />
            
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-[var(--color-primary)]/10 blur-[150px] rounded-full pointer-events-none z-0" />
            <div className="fixed top-[40%] right-0 w-[500px] h-[500px] bg-[var(--color-glow-violet)]/10 blur-[150px] rounded-full pointer-events-none z-0" />

            <section className="relative z-10 pt-24 pb-32 px-4 md:px-8 max-w-[1200px] mx-auto min-h-[85vh] flex flex-col justify-center">
                <motion.div 
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[32px] md:rounded-[40px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col relative"
                >
                    <div className="w-full px-6 md:px-12 pt-10 pb-6 border-b border-white/5 bg-white/[0.02]">
                        <div className="flex justify-between items-center max-w-3xl mx-auto relative">
                            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-white/10 -translate-y-1/2 z-0" />
                            <div 
                                className="absolute top-1/2 left-0 h-[2px] bg-[var(--color-primary)] -translate-y-1/2 z-0 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(255,107,107,0.5)]"
                                style={{ width: `${((step - 1) / 3) * 100}%` }}
                            />

                            {STEPS.map((s) => {
                                const isActive = s.id === step;
                                const isCompleted = s.id < step;
                                return (
                                    <div key={s.id} className="relative z-10 flex flex-col items-center gap-3">
                                        <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm md:text-base font-bold transition-all duration-500 ${
                                            isActive ? 'bg-[var(--color-primary)] text-white shadow-[0_0_20px_rgba(255,107,107,0.6)] scale-110' : 
                                            isCompleted ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/50' : 
                                            'bg-white/5 border border-white/10 text-white/40'
                                        }`}>
                                            {isCompleted ? <Check size={20} /> : s.id}
                                        </div>
                                        <span className={`absolute top-14 text-xs md:text-sm font-medium whitespace-nowrap hidden md:block transition-colors duration-300 ${
                                            isActive ? 'text-white drop-shadow-md' : 
                                            isCompleted ? 'text-white/70' : 
                                            'text-white/30'
                                        }`}>
                                            {s.title}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex-grow p-6 md:p-12 min-h-[500px] relative overflow-hidden">
                        <AnimatePresence mode="wait" custom={direction}>
                            {/* STEP 1: CHOOSE SERVICE */}
                            {step === 1 && (
                                <motion.div 
                                    key="step1"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter" animate="center" exit="exit"
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                    className="w-full h-full flex flex-col"
                                >
                                    <div className="text-center mb-10">
                                        <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">Select a Service</h2>
                                        <p className="text-[var(--color-text-muted)] font-light">What would you like to partner with us on?</p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 overflow-y-auto pr-2 pb-4 custom-scrollbar max-h-[50vh]">
                                        {services.map((srv) => {
                                            const Icon = IconMap[srv.icon] || PhoneCall;
                                            const isSelected = selectedService === srv.id.toString();
                                            return (
                                                <div 
                                                    key={srv.id}
                                                    id={`service-${srv.id}`}
                                                    onClick={() => {
                                                        setSelectedService(srv.id.toString());
                                                        trackCustomPixelEvent('ServiceSelected', { serviceTitle: srv.title });
                                                    }}
                                                    className={`group p-5 md:p-6 rounded-2xl md:rounded-[24px] cursor-pointer transition-all duration-300 flex items-start gap-4 ${
                                                        isSelected 
                                                            ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)] shadow-[0_0_25px_rgba(255,107,107,0.2)] -translate-y-1' 
                                                            : 'bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10 hover:-translate-y-1'
                                                    } border`}
                                                >
                                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                                                        isSelected ? 'bg-[var(--color-primary)] text-white shadow-lg' : 'bg-white/5 text-[var(--color-primary)] group-hover:bg-white/10'
                                                    }`}>
                                                        <Icon size={24} />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-white mb-1 leading-tight">{srv.title}</h4>
                                                        <p className="text-xs md:text-sm text-white/50 font-light leading-snug line-clamp-2">{srv.description}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 2: DATE, TIME & PLATFORM */}
                            {step === 2 && (
                                <motion.div 
                                    key="step2"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter" animate="center" exit="exit"
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                    className="w-full h-full flex flex-col"
                                >
                                    <div className="text-center mb-10">
                                        <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">Select Date & Platform</h2>
                                        <p className="text-[var(--color-text-muted)] font-light">Choose a slot and how you&apos;d like to meet.</p>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px_300px] gap-6 md:gap-8 max-w-6xl mx-auto w-full">
                                        
                                        {/* Calendar */}
                                        <div className="bg-white/5 border border-white/10 rounded-[28px] p-6">
                                            <div className="flex justify-between items-center mb-6">
                                                <button onClick={() => changeMonth(-1)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><ChevronLeft size={18} className="text-white/70" /></button>
                                                <h3 className="font-bold text-lg text-white">{monthName}</h3>
                                                <button onClick={() => changeMonth(1)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"><ChevronRight size={18} className="text-white/70" /></button>
                                            </div>
                                            
                                            <div className="grid grid-cols-7 gap-1 mb-2">
                                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                                                    <div key={d} className="text-center text-xs font-semibold text-white/40 uppercase tracking-wider pb-2">{d}</div>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-7 gap-1">
                                                {Array.from({length: startOffset}).map((_, i) => <div key={`empty-${i}`} />)}
                                                {Array.from({length: daysInMonth(viewDate.getFullYear(), viewDate.getMonth())}, (_, i) => i + 1).map(day => {
                                                    const dateStr = `${viewDate.getFullYear()}-${String(viewDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                                                    const hasAvailability = hasAnyAvailability(dateStr);
                                                    const isSelected = selectedDateStr === dateStr;
                                                    const isPast = new Date(dateStr) < new Date(new Date().setHours(0,0,0,0));

                                                    return (
                                                        <button 
                                                            key={day}
                                                            disabled={!hasAvailability || isPast}
                                                            onClick={() => { 
                                                                setSelectedDateStr(dateStr); 
                                                                setSelectedTime(null); 
                                                                trackCustomPixelEvent('DateSelected', { date: dateStr });
                                                            }}
                                                            className={`aspect-square rounded-full flex flex-col items-center justify-center text-sm font-medium transition-all duration-300 relative ${
                                                                !hasAvailability || isPast ? 'text-white/10 cursor-not-allowed' :
                                                                isSelected ? 'bg-[var(--color-primary)] text-white shadow-[0_0_15px_rgba(255,107,107,0.5)] scale-110 z-10 font-bold' :
                                                                'text-white hover:bg-white/10 hover:text-[var(--color-primary)]'
                                                            }`}
                                                        >
                                                            {day}
                                                            {hasAvailability && !isSelected && !isPast && (
                                                                <div className="absolute bottom-1 w-1 h-1 bg-[var(--color-primary)] rounded-full" />
                                                            )}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Time Slots */}
                                        <div className="bg-white/5 border border-white/10 rounded-[28px] p-6 flex flex-col">
                                            <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                                                <Clock className="text-[var(--color-primary)]" size={18} />
                                                Available Times
                                            </h3>
                                            
                                            {!selectedDateStr ? (
                                                <div className="flex-grow flex items-center justify-center border border-white/5 border-dashed rounded-[16px] bg-white/[0.02]">
                                                    <p className="text-white/40 text-sm">Select an available date</p>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar flex-grow max-h-[250px]">
                                                    {getAvailableTimesForDate(selectedDateStr).map(time => {
                                                        const isSelected = selectedTime === time;
                                                        return (
                                                            <button
                                                                key={time}
                                                                onClick={() => {
                                                                    setSelectedTime(time);
                                                                    trackCustomPixelEvent('TimeSelected', { time });
                                                                }}
                                                                className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-300 border text-center ${
                                                                    isSelected 
                                                                        ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)] text-[var(--color-primary)] shadow-[0_0_15px_rgba(255,107,107,0.15)]' 
                                                                        : 'bg-white/5 border-white/10 text-white/70 hover:border-[var(--color-primary)]/50 hover:text-white'
                                                                }`}
                                                            >
                                                                {formatDisplayTime(time)}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            
                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                <p className="text-xs text-white/50 text-center flex flex-col items-center gap-1">
                                                    <span>Times shown in</span>
                                                    <span className="font-bold text-white/80 tracking-wide">{userTimezone}</span>
                                                    <span className="text-[10px] font-mono opacity-60 tracking-tighter bg-white/5 px-1.5 py-0.5 rounded uppercase">({gmtOffset})</span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Platform Selection */}
                                        <div className="bg-white/5 border border-white/10 rounded-[28px] p-6 flex flex-col">
                                            <h3 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                                                <VideoIcon className="text-[var(--color-primary)]" size={18} />
                                                Meeting Platform
                                            </h3>
                                            
                                            <div className="flex flex-col gap-3">
                                                <div
                                                    className="w-full flex items-center gap-3 p-4 rounded-xl bg-[var(--color-primary)]/10 border border-[var(--color-primary)] transition-all duration-300"
                                                >
                                                    <GoogleMeetLogo />
                                                    <span className="font-semibold">Google Meet</span>
                                                    <Check size={16} className="ml-auto text-[var(--color-primary)]" />
                                                </div>
                                                <p className="text-xs text-white/40 px-2 leading-relaxed">
                                                    We use Google Meet for our consultations. A meeting link will be sent to your email.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 3: DETAILS */}
                            {step === 3 && (
                                <motion.div 
                                    key="step3"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter" animate="center" exit="exit"
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                    className="w-full h-full flex flex-col items-center"
                                >
                                    <div className="text-center mb-10">
                                        <h2 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tight">Your Details</h2>
                                        <p className="text-[var(--color-text-muted)] font-light">We need a few details to finalize your booking.</p>
                                    </div>

                                    <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 md:gap-12">
                                        
                                        <div className="space-y-5">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">Full Name *</label>
                                                    <div className="relative">
                                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                                        <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} type="text" placeholder="John Doe" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors" />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">Email Address *</label>
                                                    <div className="relative">
                                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                                        <input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} type="email" placeholder="john@example.com" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors" />
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">Phone Number *</label>
                                                    <div className="relative">
                                                        <PhoneCall className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                                        <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} type="tel" placeholder="+1 (555) 000-0000" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors" />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">WhatsApp (Optional)</label>
                                                    <div className="relative">
                                                        <LucideIcons.MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                                        <input value={formData.whatsapp} onChange={e => setFormData({...formData, whatsapp: e.target.value})} type="tel" placeholder="+1 (555) 000-0000" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">Your Location / Address *</label>
                                                <div className="relative">
                                                    <LucideIcons.MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={18} />
                                                    <input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} type="text" placeholder="City, Country or Full Address" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors" />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-white/60 uppercase tracking-widest pl-1">Meeting Notes (Optional)</label>
                                                <div className="relative">
                                                    <FileText className="absolute left-4 top-4 text-white/40" size={18} />
                                                    <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={4} placeholder="What would you like to discuss?" className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-[var(--color-primary)] transition-colors resize-none custom-scrollbar" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Summary Card */}
                                        <div>
                                            <div className="bg-[var(--color-primary)]/5 border border-[var(--color-primary)]/20 rounded-3xl p-6 md:p-8 backdrop-blur-md shadow-[0_20px_40px_rgba(0,0,0,0.3)]">
                                                <h4 className="font-bold text-lg text-white mb-6 border-b border-white/10 pb-4">Booking Summary</h4>
                                                
                                                <div className="space-y-5">
                                                    <div>
                                                        <p className="text-xs text-[var(--color-primary)] uppercase tracking-wider font-bold mb-1">Service</p>
                                                        <p className="font-medium text-white text-sm md:text-base leading-snug">{getSelectedServiceName()}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-[var(--color-primary)] uppercase tracking-wider font-bold mb-1">Date, Time & Zone</p>
                                                        <p className="font-medium text-white text-sm md:text-base">
                                                            {formatDisplayDate(selectedDateStr || "")} <br/>
                                                            <span className="text-[var(--color-primary-highlight)]">{formatDisplayTime(selectedTime || "")}</span> <br/>
                                                            <span className="text-white/60 font-light text-xs">{userTimezone}</span>
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-[var(--color-primary)] uppercase tracking-wider font-bold mb-1">Platform</p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <GoogleMeetLogo />
                                                            <p className="font-medium text-white text-sm">Google Meet</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="mt-6 flex items-start gap-3 text-white/40 text-xs font-light">
                                                <ShieldCheck className="text-[var(--color-primary)] shrink-0" size={16} />
                                                <p>Your information is secure. We use this exclusively to prepare for our meeting.</p>
                                            </div>
                                        </div>

                                    </div>
                                </motion.div>
                            )}

                            {/* STEP 4: CONFIRMATION */}
                            {step === 4 && (
                                <motion.div 
                                    key="step4"
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter" animate="center" exit="exit"
                                    transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
                                    className="w-full h-full flex flex-col items-center justify-center text-center py-10"
                                >
                                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[#ff8c8c] flex items-center justify-center shadow-[0_0_50px_rgba(255,107,107,0.5)] mb-8 relative">
                                        <div className="absolute inset-0 rounded-full animate-ping bg-[var(--color-primary)] opacity-20" />
                                        <Check size={48} className="text-white" strokeWidth={3} />
                                    </div>
                                    
                                    <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">Meeting Requested!</h2>
                                    <p className="text-lg md:text-xl text-[var(--color-text-muted)] max-w-lg mx-auto font-light leading-relaxed mb-10">
                                        We&apos;ve received your request. We will review it and send a Google Meet calendar invitation to <span className="text-white font-medium">{formData.email}</span> shortly.
                                    </p>

                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 max-w-md w-full mb-10 text-left">
                                        <h4 className="font-bold text-white mb-4 pb-4 border-b border-white/10">Request Details</h4>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-start">
                                                <span className="text-white/50 text-sm">Service</span>
                                                <span className="text-white text-sm font-medium text-right max-w-[60%]">{getSelectedServiceName()}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-white/50 text-sm">When</span>
                                                <span className="text-white text-sm font-medium text-right">{formatDisplayDate(selectedDateStr || "")} at {formatDisplayTime(selectedTime || "")}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-white/50 text-sm">Timezone</span>
                                                <span className="text-white text-xs font-medium text-right">{userTimezone}</span>
                                            </div>
                                            <div className="flex justify-between items-center pt-2 border-t border-white/5">
                                                <span className="text-white/50 text-sm">Platform</span>
                                                <span className="text-white text-sm font-medium text-right flex items-center gap-2">
                                                    <GoogleMeetLogo /> Google Meet
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <button 
                                            onClick={() => window.location.href = '/'}
                                            className="bg-[var(--color-primary)] hover:bg-[#ff5555] text-white rounded-full px-8 py-4 font-bold transition-all shadow-[0_0_20px_rgba(255,107,107,0.3)] hover:shadow-[0_0_30px_rgba(255,107,107,0.5)]"
                                        >
                                            Back to Home
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setStep(1);
                                                setSelectedService(null);
                                                setSelectedDateStr(null);
                                                setSelectedTime(null);
                                                setFormData({name: '', email: '', company: '', phone: '', whatsapp: '', address: '', notes: ''});
                                            }}
                                            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-full px-8 py-4 font-bold transition-all"
                                        >
                                            Book Another
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                        </AnimatePresence>
                    </div>

                    {/* Bottom Navigation */}
                    {step < 4 && (
                        <div className="w-full px-6 md:px-12 py-6 bg-white/[0.02] border-t border-white/5 flex justify-between items-center">
                            <button 
                                onClick={prevStep}
                                disabled={step === 1 || isSubmitting}
                                className={`flex items-center gap-2 font-medium px-4 py-2 rounded-full transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
                            >
                                <ChevronLeft size={18} /> Back
                            </button>
                            
                            <button 
                                onClick={nextStep}
                                disabled={
                                    (step === 1 && !selectedService) || 
                                    (step === 2 && (!selectedDateStr || !selectedTime)) ||
                                    isSubmitting
                                }
                                className={`flex items-center justify-center min-w-[140px] gap-2 font-bold px-8 py-3 rounded-full transition-all duration-300 ${
                                    (step === 1 && !selectedService) || (step === 2 && (!selectedDateStr || !selectedTime))
                                        ? 'bg-white/5 text-white/30 cursor-not-allowed border border-white/5'
                                        : 'bg-[var(--color-primary)] hover:bg-[#ff5555] text-white shadow-[0_0_20px_rgba(255,107,107,0.3)] hover:shadow-[0_0_30px_rgba(255,107,107,0.5)] hover:-translate-y-0.5'
                                }`}
                            >
                                {isSubmitting ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        {step === 3 ? "Request Meeting" : "Continue"} 
                                        {step < 3 && <ChevronRight size={18} />}
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </motion.div>
                
            </section>

            <Footer />
        </main>
    );
}

export default function BookPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#05060F] w-full" />}>
            <BookPageContent />
        </Suspense>
    );
}
