"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Send, 
  FileText, 
  Image as ImageIcon, 
  Loader2, 
  ChevronRight, 
  ChevronDown,
  Info,
  ArrowRight,
  BookOpen,
  DollarSign,
  Star,
  CheckCircle2,
  X,
  BadgeCheck,
  MessageSquare,
  Phone,
  Mail,
  User
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

function Typewriter({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState("");
  const animatedOnce = useRef(false);
  
  useEffect(() => {
    if (animatedOnce.current) {
        setDisplayedText(text);
        return;
    }

    let index = 0;
    const interval = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(prev => prev + text.charAt(index));
        index++;
      } else {
        clearInterval(interval);
        animatedOnce.current = true;
      }
    }, 10);
    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayedText}</span>;
}

interface ChatMessage {
  role: "user" | "model";
  content: string;
  isResult?: boolean;
  resultData?: any;
}

const LOADING_MESSAGES = [
  "Consulting our marketing genie...",
  "Reviewing our elite services for you...",
  "Analyzing your project DNA...",
  "Crafting your customized success roadmap...",
  "Matching your goals with our strategies...",
  "Almost there! Polishing your strategy...",
  "Calculating the best path for your growth..."
];

export default function KnowOurServicesPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsAnalyzing] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  // User Details State
  const [userDetails, setUserDetails] = useState({
    name: "",
    email: "",
    phone: ""
  });
  const [isDetailsStep, setIsDetailsStep] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Rotate loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTyping) {
      interval = setInterval(() => {
        setLoadingMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isTyping]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth"
      });
    }
  };

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      setShowScrollButton(!isNearBottom);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isDetailsStep]);

  useEffect(() => {
    const scrollArea = scrollRef.current;
    if (scrollArea) {
      scrollArea.addEventListener('scroll', handleScroll);
      return () => scrollArea.removeEventListener('scroll', handleScroll);
    }
  }, []);

  useEffect(() => {
    // Initial welcome message
    setMessages([
      {
        role: "model",
        content: "Hi! I'm the Crazy Turtle Agent. Before we dive into your project, could you please provide your contact details? This helps me keep track of our conversation and prepare a customized strategy for you."
      }
    ]);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).filter(file => file.type === 'application/pdf');
      if (files.length < e.target.files.length) {
        alert("Only PDF files are allowed.");
      }
      setAttachedFiles(prev => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() && attachedFiles.length === 0) return;

    const userGoal = inputValue;
    const currentFiles = [...attachedFiles];
    
    // Add user message to UI
    const newUserMsg: ChatMessage = { role: "user", content: userGoal };
    setMessages(prev => [...prev, newUserMsg]);
    
    setInputValue("");
    setAttachedFiles([]);
    setIsAnalyzing(true);

    try {
      // Process files to base64
      const processedFiles = await Promise.all(
        currentFiles.map(async (file) => ({
          name: file.name,
          type: file.type,
          data: await convertToBase64(file)
        }))
      );

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userGoal,
          files: processedFiles,
          userName: userDetails.name,
          userEmail: userDetails.email,
          userPhone: userDetails.phone
        })
      });

      const data = await response.json();

      if (data.error) {
        setMessages(prev => [...prev, { role: "model", content: data.error }]);
      } else if (data.analysis) {
        setMessages(prev => [...prev, { 
            role: "model", 
            content: "Analysis Complete! Here is your custom project roadmap.", 
            isResult: true, 
            resultData: data.analysis 
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: "model", content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsAnalyzing(false);
      setLoadingMessageIndex(0);
    }
  };

  const startAnalysis = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userDetails.name || !userDetails.email || !userDetails.phone) return;
    setIsDetailsStep(false);
    setMessages(prev => [...prev, {
        role: "model",
        content: `Thanks ${userDetails.name.split(' ')[0]}! Now, tell me about your project, your goals, or any specific requirements. You can even upload your project brief in PDF format.`
    }]);
  };

  return (
    <main className="bg-[#05060F] min-h-screen text-white flex flex-col">
      <Navbar />
      
      <div className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 flex flex-col gap-8">
        
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7C5CFF]/10 border border-[#7C5CFF]/20 text-[#7C5CFF] text-[10px] font-black uppercase tracking-widest mb-2">
             <Star size={12} className="animate-pulse" /> AI Powered Project Planner
          </div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black tracking-tighter uppercase text-gradient-mesh"
          >
            Project Insight Agent
          </motion.h1>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto"
          >
            {[
              { icon: MessageSquare, title: "1. Describe", desc: "Tell us your goals, target audience, and vision." },
              { icon: FileText, title: "2. Upload PDF", desc: "Share project briefs or requirements in PDF format." },
              { icon: BadgeCheck, title: "3. Analyze", desc: "Get instant roadmap, pricing, and matching services." }
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="bg-[#0A0B1A] border border-[#1A1B3A] p-4 rounded-2xl flex flex-col items-center gap-2">
                  <div className="p-2 rounded-lg bg-[#7C5CFF]/10 text-[#7C5CFF]">
                    <Icon size={16} />
                  </div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">{step.title}</h4>
                  <p className="text-[10px] text-[var(--color-text-muted)]">{step.desc}</p>
                </div>
              )
            })}
          </motion.div>
        </div>

        {/* Chat Interface */}
        <div className="flex-1 flex flex-col bg-[#0A0B1A] border border-[#1A1B3A] rounded-[32px] overflow-hidden shadow-2xl h-[600px] relative">
          
          {/* Instructions Bar */}
          <div className="bg-[#12142A] px-6 py-3 border-b border-[#1A1B3A] flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             <span className="text-[10px] font-bold text-[#A9ABCB] uppercase tracking-widest">
               AI Analysis Active
             </span>
             <div className="ml-auto flex items-center gap-4 text-[10px] text-white/40">
                <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Deep Analysis</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Instant Pricing</span>
             </div>
          </div>

          {/* Messages Area */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 custom-scrollbar scroll-smooth"
          >
            {messages.map((msg, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.isResult ? (
                  <ResultCard data={msg.resultData} user={userDetails} />
                ) : (
                  <div className={`max-w-[80%] p-5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[var(--color-primary)] text-white ml-12 rounded-tr-none shadow-lg' 
                      : 'bg-[#1A1B3A] text-[#E6E7FF] mr-12 rounded-tl-none border border-[#2d2f5a]'
                  }`}>
                    {msg.role === 'model' ? <Typewriter text={msg.content} /> : msg.content}
                  </div>
                )}
              </motion.div>
            ))}
            
            {isDetailsStep && (
                <div className="flex-1 flex items-center justify-center min-h-[400px]">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        className="bg-[#1A1B3A] p-8 md:p-10 rounded-[32px] border border-[#7C5CFF]/30 w-full max-w-md shadow-[0_0_50px_rgba(124,92,255,0.2)] relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#7C5CFF] to-transparent opacity-50" />
                        
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-[#7C5CFF]/10 rounded-2xl flex items-center justify-center text-[#7C5CFF] mx-auto mb-4 shadow-inner border border-[#7C5CFF]/20">
                                <User size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-white uppercase tracking-tighter">Get Started</h3>
                            <p className="text-[10px] text-[var(--color-text-muted)] mt-2 font-bold uppercase tracking-widest opacity-60">Identity Verification Required</p>
                        </div>

                        <form onSubmit={startAnalysis} className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7C5CFF]/50" size={16} />
                                    <input 
                                        required
                                        type="text" 
                                        value={userDetails.name}
                                        onChange={e => setUserDetails({...userDetails, name: e.target.value})}
                                        placeholder="John Doe"
                                        className="w-full bg-[#05060F] border border-[#2d2f5a] rounded-xl py-3.5 pl-12 pr-4 text-sm text-white focus:border-[#7C5CFF] outline-none transition-all placeholder:text-white/10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7C5CFF]/50" size={16} />
                                    <input 
                                        required
                                        type="email" 
                                        value={userDetails.email}
                                        onChange={e => setUserDetails({...userDetails, email: e.target.value})}
                                        placeholder="john@example.com"
                                        className="w-full bg-[#05060F] border border-[#2d2f5a] rounded-xl py-3.5 pl-12 pr-4 text-sm text-white focus:border-[#7C5CFF] outline-none transition-all placeholder:text-white/10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em] ml-1">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7C5CFF]/50" size={16} />
                                    <input 
                                        required
                                        type="tel" 
                                        value={userDetails.phone}
                                        onChange={e => setUserDetails({...userDetails, phone: e.target.value})}
                                        placeholder="+1 555 000 000"
                                        className="w-full bg-[#05060F] border border-[#2d2f5a] rounded-xl py-3.5 pl-12 pr-4 text-sm text-white focus:border-[#7C5CFF] outline-none transition-all placeholder:text-white/10"
                                    />
                                </div>
                            </div>
                            <button 
                                type="submit"
                                className="w-full py-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-glow-pink)] text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs hover:scale-[1.02] active:scale-[0.98] transition-all mt-6 shadow-[0_10px_30px_rgba(124,92,255,0.3)]"
                            >
                                Securely Begin Analysis
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#1A1B3A] p-5 rounded-2xl rounded-tl-none border border-[#2d2f5a] flex items-center gap-3 text-sm text-[var(--color-text-muted)] transition-all duration-500">
                  <Loader2 className="animate-spin text-[#7C5CFF]" size={16} />
                  <motion.span
                    key={loadingMessageIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                  >
                    {LOADING_MESSAGES[loadingMessageIndex]}
                  </motion.span>
                </div>
              </div>
            )}
          </div>

          {/* Scroll Bottom Button */}
          <AnimatePresence>
            {showScrollButton && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={scrollToBottom}
                className="absolute bottom-32 right-10 p-3 rounded-full bg-[#7C5CFF] text-white shadow-lg hover:scale-110 active:scale-95 transition-all z-20"
              >
                <ChevronDown size={20} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Input Area */}
          <div className={`p-6 bg-[#12142A] border-t border-[#1A1B3A] space-y-4 ${isDetailsStep ? 'opacity-20 pointer-events-none' : ''}`}>
            
            {/* File Previews */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attachedFiles.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-[#1A1B3A] border border-[#7C5CFF]/30 px-3 py-1.5 rounded-full text-[10px] font-medium text-white">
                    <FileText size={12} className="text-[#7C5CFF]" />
                    <span className="max-w-[100px] truncate">{file.name}</span>
                    <button onClick={() => removeFile(idx)} className="hover:text-red-400 transition-colors ml-1">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea 
                  rows={1}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Tell us about your project goals..."
                  className="w-full bg-[#05060F] border border-[#2d2f5a] rounded-2xl px-6 py-4 pr-32 text-sm text-white focus:outline-none focus:border-[#7C5CFF] transition-all resize-none overflow-hidden"
                />
                
                {/* Actions */}
                <div className="absolute right-4 bottom-3 flex items-center gap-2">
                   <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-[#A9ABCB] hover:text-[#7C5CFF] transition-colors flex items-center gap-2 group"
                    title="Upload PDF"
                   >
                     <FileText size={20} />
                     <span className="text-[10px] font-bold uppercase tracking-widest hidden group-hover:block">Upload PDF</span>
                   </button>
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    multiple 
                    className="hidden" 
                    accept="application/pdf" 
                   />
                </div>
              </div>
              
              <button 
                onClick={handleSendMessage}
                disabled={isTyping || (!inputValue.trim() && attachedFiles.length === 0)}
                className="p-4 bg-gradient-to-tr from-[var(--color-primary)] to-[var(--color-glow-pink)] rounded-2xl text-white shadow-lg shadow-[#7C5CFF]/20 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100"
              >
                <Send size={20} />
              </button>
            </div>

            <p className="text-[9px] text-white/20 text-center uppercase tracking-[0.2em] font-bold">
              AI uses provided site context & real-time service data
            </p>
          </div>
        </div>

        {/* Tip */}
        <div className="bg-[#7C5CFF]/5 border border-[#7C5CFF]/20 rounded-2xl p-6 flex items-start gap-4">
           <Info className="text-[#7C5CFF] shrink-0 mt-1" size={20} />
           <div className="space-y-1">
             <h4 className="text-sm font-bold">Pro Tip for Best Analysis</h4>
             <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
               Be specific about your industry, target audience, and desired outcomes. Uploading a detailed project brief in **PDF format** helps our AI provide much more accurate pricing and strategy.
             </p>
           </div>
        </div>

      </div>

      <Footer />
    </main>
  );
}

function ResultCard({ data, user }: { data: any, user: any }) {
  const handleBooking = () => {
    // Collect all suggested service names
    const services = data.suggestedServices?.map((s: any) => s.name).join(', ') || "";
    const params = new URLSearchParams({
      name: user.name,
      email: user.email,
      phone: user.phone,
      services: services,
      source: 'ai_agent'
    });
    window.location.href = `/book?${params.toString()}`;
  };

  return (
    <div className="w-full space-y-6">
      {/* Overview Section */}
      <div className="bg-[#0A0B1A] border border-[#1A1B3A] rounded-[28px] overflow-hidden shadow-2xl relative group">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-primary)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <div className="p-8 md:p-10 space-y-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] shadow-[0_0_15px_rgba(124,92,255,0.2)]">
              <BookOpen size={24} />
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Project Vision</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-[var(--color-primary)] uppercase tracking-[0.2em]">Your Goal</h4>
              <p className="text-sm text-[#A9ABCB] leading-relaxed font-light italic">
                "{data.clientGoal}"
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-[var(--color-glow-pink)] uppercase tracking-[0.2em]">Our Solution</h4>
              <p className="text-sm text-white/90 leading-relaxed font-medium">
                {data.whatWeServe}
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-[var(--color-glow-warm)] uppercase tracking-[0.2em]">The Advantage</h4>
              <p className="text-sm text-[#A9ABCB] leading-relaxed font-light">
                {data.whyUs}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {data.suggestedServices?.map((service: any, idx: number) => (
          <div key={idx} className="bg-[#12142A] border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col gap-6 hover:border-[var(--color-primary)]/30 transition-colors relative group">
            <div className="absolute top-4 right-4 text-[10px] font-black text-white/10 uppercase tracking-widest group-hover:text-[var(--color-primary)]/40 transition-colors">
               Service #{service.id || idx + 1}
            </div>
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <h4 className="text-xl font-bold text-white">{service.name}</h4>
                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider">{service.category}</p>
              </div>
              <div className="p-2 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <Star size={16} />
              </div>
            </div>
            
            <div className="flex-1">
              <ul className="space-y-3">
                {service.features?.map((f: string, i: number) => (
                  <li key={i} className="flex items-center gap-3 text-xs text-white/60">
                    <div className="w-1 h-1 rounded-full bg-[var(--color-primary)]" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 border-t border-white/5 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-bold text-white/30 tracking-widest mb-1">Estimated Budget</span>
                <span className="text-xl font-black text-white flex items-center">
                  <DollarSign size={18} className="text-[var(--color-primary)]" />
                  {service.estimatedCost}
                </span>
              </div>
              <button 
                onClick={handleBooking}
                className="bg-white/5 hover:bg-[var(--color-primary)] text-white text-[10px] font-bold px-5 py-2.5 rounded-full transition-all uppercase tracking-widest border border-white/10 hover:border-[var(--color-primary)] shadow-lg"
              >
                Book Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Final Action */}
      <div className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-glow-pink)] p-[1px] rounded-[32px] overflow-hidden group">
        <div className="bg-[#05060F] rounded-[31px] p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8">
           <div className="space-y-2 text-center md:text-left">
             <h3 className="text-2xl font-bold">Ready to make it happen?</h3>
             <p className="text-[var(--color-text-muted)] text-sm font-light">Schedule your strategy call based on these AI-generated insights.</p>
           </div>
           <button 
            onClick={handleBooking}
            className="flex items-center gap-3 px-8 py-4 bg-white text-black font-black uppercase text-sm rounded-full tracking-widest hover:scale-105 transition-all shadow-[0_10px_40px_rgba(255,255,255,0.2)] active:scale-95"
           >
             Book Consultation <ArrowRight size={18} />
           </button>
        </div>
      </div>
    </div>
  );
}
