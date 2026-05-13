/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Download,
  ChevronDown,
  Terminal,
  Smartphone,
  Share2,
  CheckCircle2,
  Apple,
  MessageSquare,
  Send,
  User,
  Bot,
  Volume2,
  VolumeX,
  Copy,
  Sun,
  Moon
} from "lucide-react";
import { GoogleGenAI } from "@google/genai";

const DiscordIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.196.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.419-2.157 2.419zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.419-2.157 2.419z"/>
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.17-2.89-.6-4.13-1.47-1.26-.88-2.22-2.19-2.68-3.64-.03 1.53-.02 3.06-.03 4.59-.01 3.7 0 7.41-.01 11.11-.14 1.11-.61 2.21-1.44 2.97-1.17 1.05-2.85 1.41-4.38 1.09-1.92-.4-3.53-2.13-3.74-4.06-.41-3.84 3.91-6.84 7.33-5.07.02-1.33.02-2.66.02-3.99-1.39-.3-2.73-.89-3.91-1.72-1.11-.8-1.99-1.92-2.53-3.19-.54-1.27-.76-2.66-.61-4.04.14-1.26.63-2.48 1.45-3.46C6.73 1.53 8.23.59 9.87.2c1.03-.24 2.11-.24 3.15-.18V4.02c-.82-.16-1.67-.12-2.44.17-.86.31-1.58.92-2.01 1.74-.31.6-.42 1.3-.31 1.96.16.99.87 1.84 1.79 2.25.69.31 1.47.39 2.22.21.05-3.45.05-6.91.05-10.36z"/>
  </svg>
);

export default function App() {
  const [currentView, setCurrentView] = useState<'delta' | 'chat'>('delta');
  const [chatMessages, setChatMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: 'أهلاً بك! أنا مساعدك الذكي NTXA AI. كيف يمكنني مساعدتك اليوم؟' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  const playSound = (type: 'click' | 'success' | 'send') => {
    if (!soundEnabled) return;
    const sounds = {
      click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
      success: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
      send: 'https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3'
    };
    const audio = new Audio(sounds[type]);
    audio.volume = 0.3;
    audio.play().catch(() => {});
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  React.useEffect(() => {
    scrollToBottom();
  }, [chatMessages, isTyping]);
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: "", visible: false });
  const deltaInstallLink = "javascript:void(0)";

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3000);
  };

  const handleInstall = () => {
    playSound('success');
    showToast("جاري بدء التثبيت... يرجى التحقق من الشاشة الرئيسية");
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isTyping) return;

    playSound('send');
    const userMsg = userInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setUserInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "أنت مساعد ذكي لتطبيق NTXA. ساعد المستخدمين في فهم كيفية استخدام التطبيق وتثبيت تطبيق دلتا. كن ودوداً ومختصراً في إجاباتك باللغة العربية. إذا سألك أحد عن هويتك، قل أنك NTXA AI CORE.",
        }
      });

      const botText = response.text || "عذراً، لم أستطع فهم ذلك.";
      setChatMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (error: any) {
      console.error("AI Error:", error);
      
      let errorMessage = "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي. يرجى المحاولة لاحقاً.";
      
      const errorStr = String(error).toLowerCase();
      const messageStr = (error.message || "").toLowerCase();

      if (errorStr.includes("429") || messageStr.includes("quota") || messageStr.includes("rate limit")) {
        errorMessage = "عذراً، تم تجاوز حد الطلبات المسموح به حالياً (Rate Limit). يرجى الانتظار دقيقة ثم المحاولة مرة أخرى.";
      } else if (errorStr.includes("network") || messageStr.includes("fetch") || messageStr.includes("failed to fetch")) {
        errorMessage = "يبدو أن هناك مشكلة في الاتصال بالإنترنت. يرجى التحقق من اتصالك والمحاولة مرة أخرى.";
      } else if (messageStr.includes("safety") || messageStr.includes("blocked")) {
        errorMessage = "عذراً، تم حجب الرد بسبب سياسات السلامة. يرجى تجربة سؤال آخر.";
      } else if (errorStr.includes("500") || errorStr.includes("503")) {
        errorMessage = "خوادم الذكاء الاصطناعي تواجه ضغطاً حالياً. يرجى المحاولة بعد قليل.";
      } else if (messageStr.includes("api key")) {
        errorMessage = "خطأ في مفتاح التشغيل (API Key). يرجى التأكد من الإعدادات.";
      }

      setChatMessages(prev => [...prev, { role: 'bot', text: errorMessage }]);
      playSound('click'); // Play a subtle click sound to indicate an event happened
    } finally {
      setIsTyping(false);
    }
  };

  const speakText = (text: string) => {
    playSound('click');
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      window.speechSynthesis.speak(utterance);
    } else {
      showToast("عذراً، متصفحك لا يدعم خاصية النطق.");
    }
  };

  const copyMessage = (text: string) => {
    playSound('success');
    navigator.clipboard.writeText(text);
    showToast("تم نسخ النص بنجاح!");
  };

  // Generate stars for the background
  const stars = Array.from({ length: 80 }).map((_, i) => ({
    id: i,
    size: Math.random() * 2 + 0.5,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    duration: Math.random() * 30 + 20,
    twinkleDuration: Math.random() * 3 + 2,
    delay: Math.random() * -20,
  }));

  const handleShare = async () => {
    const shareData = {
      title: 'NTXA App',
      text: 'تحقق من تطبيق NTXA المتميز!',
      url: window.location.href,
    };

    try {
      playSound('success');
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err: any) {
          if (err.name === 'AbortError') return;
          console.warn('Navigator share failed, falling back to clipboard:', err);
        }
      }
      
      await navigator.clipboard.writeText(window.location.href);
      showToast("تم نسخ الرابط للمشاركة!");
    } catch (err) {
      console.error('Error sharing:', err);
      showToast("عذراً، تعذر نسخ الرابط.");
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 ${
      theme === 'dark' ? 'bg-black text-white' : 'bg-zinc-50 text-zinc-900'
    } selection:bg-indigo-500 selection:text-white relative overflow-x-hidden`} dir="rtl">
      {/* Controls */}
      <div className="fixed top-6 right-6 z-[100] flex gap-3">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playSound('click');
            setTheme(theme === 'dark' ? 'light' : 'dark');
          }}
          className={`p-3 backdrop-blur-xl border rounded-2xl transition-all shadow-2xl ${
            theme === 'dark' ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50'
          }`}
          title={theme === 'dark' ? "الوضع النهاري" : "الوضع الليلي"}
        >
          {theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (soundEnabled) playSound('click');
            setSoundEnabled(!soundEnabled);
          }}
          className={`p-3 backdrop-blur-xl border rounded-2xl transition-all shadow-2xl ${
            theme === 'dark' ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50'
          }`}
          title={soundEnabled ? "إيقاف الصوت" : "تشغيل الصوت"}
        >
          {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
        </motion.button>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-10 left-1/2 z-[100] glass px-6 py-4 rounded-2xl flex items-center gap-3 shadow-2xl border-white/20"
            style={{ minWidth: "300px" }}
          >
            <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="font-bold text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Starfield Background */}
      <div className={`fixed inset-0 pointer-events-none overflow-hidden z-0 transition-opacity duration-1000 ${theme === 'dark' ? 'opacity-100' : 'opacity-30'}`}>
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className={`absolute rounded-full ${theme === 'dark' ? 'bg-white' : 'bg-indigo-500'}`}
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              top: star.top,
              left: star.left,
              boxShadow: theme === 'dark' ? "0 0 8px rgba(255,255,255,0.8)" : "none",
            }}
            animate={{
              x: [0, 50, 0],
              y: [0, 30, 0],
              opacity: [0.1, 0.8, 0.1],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: star.twinkleDuration,
              repeat: Infinity,
              ease: "easeInOut",
              delay: star.delay,
            }}
          />
        ))}
        <div className={`absolute inset-0 transition-colors duration-1000 ${
          theme === 'dark' ? 'bg-gradient-to-b from-transparent via-black/20 to-black' : 'bg-gradient-to-b from-transparent via-indigo-50/20 to-zinc-50'
        }`} />
      </div>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center overflow-hidden px-6 z-10">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-zinc-800/20 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-zinc-900/30 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ 
            opacity: 1, 
            y: [0, 10, 0] 
          }}
          transition={{ 
            opacity: { duration: 0.8 },
            y: { 
              duration: 5, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }
          }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-4 leading-tight">
            أهلاً بك في تطبيق <span className="text-gradient">NTXA</span> 🤩
          </h1>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-10 flex flex-col items-center gap-2 text-zinc-500"
        >
          <span className="text-sm uppercase tracking-widest font-semibold">اسحب للأسفل</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown className="w-6 h-6" />
          </motion.div>
        </motion.div>
      </section>

      {/* Navigation Tabs */}
      <div className="relative z-20 flex justify-center mt-10 px-6">
        <div className={`flex p-1.5 backdrop-blur-2xl border rounded-2xl shadow-2xl transition-all ${
          theme === 'dark' ? 'bg-zinc-900/50 border-white/10' : 'bg-white/80 border-zinc-200'
        }`}>
          <motion.button
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            onClick={() => {
              playSound('click');
              setCurrentView('delta');
            }}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-500 relative overflow-hidden group ${
              currentView === 'delta' 
                ? 'text-white' 
                : theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            {currentView === 'delta' && (
              <motion.div 
                layoutId="nav-glow"
                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              تطبيق دلتا
            </span>
          </motion.button>
          <motion.button
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            onClick={() => {
              playSound('click');
              setCurrentView('chat');
            }}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-500 relative overflow-hidden group ${
              currentView === 'chat' 
                ? 'text-white' 
                : theme === 'dark' ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          >
            {currentView === 'chat' && (
              <motion.div 
                layoutId="nav-glow"
                className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              المساعد الذكي
            </span>
          </motion.button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {currentView === 'delta' ? (
          <motion.section
            key="delta"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="relative py-20 px-6 max-w-4xl mx-auto z-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className={`flex flex-col items-center text-center gap-8 p-10 rounded-[3rem] border backdrop-blur-3xl transition-all ${
                theme === 'dark' ? 'bg-zinc-950/40 border-white/10' : 'bg-white border-zinc-200 shadow-2xl'
              }`}
            >
              <div className="relative group">
                <div className={`absolute inset-0 blur-2xl rounded-full transition-all ${
                  theme === 'dark' ? 'bg-white/10 group-hover:bg-white/20' : 'bg-indigo-500/10 group-hover:bg-indigo-500/20'
                }`} />
                <div className={`relative w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] overflow-hidden shadow-2xl border flex items-center justify-center group-hover:scale-105 transition-all duration-500 ${
                  theme === 'dark' ? 'border-white/10 bg-black' : 'border-zinc-200 bg-white'
                }`}>
                  <div 
                    className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay" 
                    style={{ backgroundImage: "url('https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=800&h=800')" }}
                  />
                  <span className={`relative text-4xl md:text-5xl font-display font-black tracking-tighter transition-colors ${
                    theme === 'dark' ? 'text-zinc-200' : 'text-zinc-900'
                  }`} style={{ filter: theme === 'dark' ? "drop-shadow(0 0 15px rgba(255,255,255,0.3))" : "none" }}>NTXA</span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md transition-all ${
                    theme === 'dark' ? 'bg-white/10 border-white/20 text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-900'
                  }`}>
                    <Apple className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">للأيفون فقط | iPhone Only</span>
                  </div>
                </div>
                <h2 className={`text-4xl font-display font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>تثبيت تطبيق دلتا</h2>
                
                {/* Rating and Description */}
                <div className="flex flex-col items-center gap-4 mt-6">
                  <div className="flex items-center gap-1 text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, scale: 0.5 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                      >
                        <span className="text-2xl">⭐</span>
                      </motion.span>
                    ))}
                    <span className={`font-bold mr-2 transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>5.0/5.0</span>
                  </div>
                  
                  <p className={`text-lg max-w-2xl mx-auto leading-relaxed transition-colors ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    استمتع بتجربة فريدة مع تطبيق <span className={`font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>دلتا (Delta)</span> الذي يتميز بـ <span className={`font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>سلاسة فائقة</span> لا تضاهى. يحتوي التطبيق على مكتبة ضخمة تضم <span className={`font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>أكثر من 100,000 سكربت</span> جاهز للاستخدام، مما يجعله الخيار الأول والأفضل مقارنة بجميع الهاكات الأخرى المتاحة.
                  </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 w-full">
                  <div className={`p-4 rounded-2xl border text-right transition-all ${
                    theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>+100k</div>
                    <div className="text-zinc-500 text-sm">سكربت جاهز للاستخدام</div>
                  </div>
                  <div className={`p-4 rounded-2xl border text-right transition-all ${
                    theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className={`text-2xl font-bold mb-1 transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>سلاسة 120Hz</div>
                    <div className="text-zinc-500 text-sm">استجابة فورية وأداء مستقر</div>
                  </div>
                </div>

                <p className={`text-sm mt-8 transition-colors ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  اضغط على الزر أدناه لتثبيت التطبيق مباشرة على جهازك.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
                <motion.a 
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  href={deltaInstallLink}
                  onClick={handleInstall}
                  className="btn-primary w-full md:w-auto min-w-[240px] group"
                >
                  تثبيت مباشر
                  <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                </motion.a>
                
                <motion.button 
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  onClick={handleShare}
                  className={`px-8 py-4 rounded-2xl font-bold text-lg border transition-all flex items-center justify-center gap-2 group ${
                    theme === 'dark' ? 'bg-zinc-900 text-white border-white/10 hover:bg-zinc-800' : 'bg-white text-zinc-900 border-zinc-200 hover:bg-zinc-50 shadow-sm'
                  }`}
                >
                  مشاركة
                  <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                </motion.button>
              </div>

              <div className="mt-8 flex flex-col items-center gap-3">
                <span className={`text-xs font-medium uppercase tracking-widest transition-colors ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'}`}>أو التثبيت اليدوي</span>
                <motion.a 
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  href="https://cdn.gloopup.net/file/Delta-2.714.1077.ipa"
                  onClick={() => playSound('success')}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center gap-2 group shadow-lg ${
                    theme === 'dark' ? 'bg-white text-black hover:bg-zinc-200 shadow-white/5' : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-zinc-900/10'
                  }`}
                >
                  <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                  تحميل ملف IPA
                </motion.a>
              </div>
            </motion.div>
          </motion.section>
        ) : (
          <motion.section
            key="chat"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="relative py-12 px-4 md:px-6 max-w-5xl mx-auto z-10 h-[calc(100vh-200px)] min-h-[600px]"
          >
            <div className={`relative h-full flex flex-col rounded-[2.5rem] overflow-hidden border backdrop-blur-3xl shadow-2xl transition-all ${
              theme === 'dark' ? 'border-white/10 bg-zinc-950/40' : 'border-zinc-200 bg-white/80'
            }`}>
              {/* Atmospheric Background Elements */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div 
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.1, 0.2, 0.1],
                    x: [0, 50, 0],
                    y: [0, -30, 0]
                  }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  className={`absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[100px] ${
                    theme === 'dark' ? 'bg-indigo-600/20' : 'bg-indigo-200/40'
                  }`} 
                />
                <motion.div 
                  animate={{ 
                    scale: [1.2, 1, 1.2],
                    opacity: [0.1, 0.15, 0.1],
                    x: [0, -40, 0],
                    y: [0, 40, 0]
                  }}
                  transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                  className={`absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-[100px] ${
                    theme === 'dark' ? 'bg-purple-600/20' : 'bg-purple-200/40'
                  }`} 
                />
              </div>

              {/* Chat Header */}
              <div className={`relative p-6 border-b flex items-center justify-between backdrop-blur-md z-20 transition-all ${
                theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-zinc-50/50 border-zinc-200'
              }`}>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/40 blur-lg rounded-full animate-pulse" />
                    <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center border border-white/20 shadow-lg">
                      <Bot className="w-7 h-7 text-white" />
                    </div>
                  </div>
                  <div className="text-right">
                    <h3 className={`text-xl font-display font-bold tracking-tight transition-colors ${
                      theme === 'dark' ? 'text-white' : 'text-zinc-900'
                    }`}>NTXA AI CORE</h3>
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-[0.2em]">Neural Engine Active</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                    </div>
                  </div>
                </div>
                
                <div className="hidden md:flex items-center gap-3">
                  <div className={`px-3 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest transition-all ${
                    theme === 'dark' ? 'bg-white/5 border-white/10 text-zinc-500' : 'bg-zinc-100 border-zinc-200 text-zinc-400'
                  }`}>
                    v3.1-flash
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="relative flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-hide z-10">
                {chatMessages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`group relative max-w-[85%] md:max-w-[70%] ${
                      msg.role === 'user' ? 'order-2' : 'order-1'
                    }`}>
                      {/* Message Bubble */}
                      <div className={`relative p-5 rounded-[2rem] shadow-2xl transition-all duration-300 ${
                        msg.role === 'user' 
                          ? (theme === 'dark' ? 'bg-zinc-900/80 border border-white/10 text-zinc-100 rounded-tr-none' : 'bg-white border border-zinc-200 text-zinc-800 rounded-tr-none shadow-sm')
                          : (theme === 'dark' ? 'bg-indigo-600/90 border border-indigo-400/30 text-white rounded-tl-none shadow-indigo-500/20' : 'bg-indigo-600 text-white rounded-tl-none shadow-lg shadow-indigo-500/20')
                      }`}>
                        <div className="flex items-center gap-3 mb-2 justify-between">
                          <div className="flex items-center gap-2">
                            {msg.role === 'bot' && (
                              <motion.button 
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => speakText(msg.text)}
                                className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors border border-white/10"
                                title="نطق النص"
                              >
                                <Volume2 className="w-4 h-4" />
                              </motion.button>
                            )}
                            <motion.button 
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => copyMessage(msg.text)}
                              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors border border-white/10"
                              title="نسخ النص"
                            >
                              <Copy className="w-4 h-4" />
                            </motion.button>
                          </div>
                          <span className={`text-[10px] font-mono uppercase tracking-widest opacity-60 ${
                            msg.role === 'user' ? (theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500') : 'text-indigo-200'
                          }`}>
                            {msg.role === 'user' ? 'Authorized User' : 'System Response'}
                          </span>
                        </div>
                        <p className="text-base leading-relaxed text-right font-medium">{msg.text}</p>
                      </div>
                      
                      {/* Avatar/Icon */}
                      <div className={`absolute -bottom-2 ${msg.role === 'user' ? '-left-2' : '-right-2'}`}>
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border shadow-lg transition-all ${
                          msg.role === 'user' 
                            ? (theme === 'dark' ? 'bg-zinc-800 border-white/10 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-500')
                            : 'bg-indigo-500 border-white/20 text-white'
                        }`}>
                          {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                  >
                    <div className={`backdrop-blur-md p-5 rounded-[2rem] rounded-tl-none border flex items-center gap-3 transition-all ${
                      theme === 'dark' ? 'bg-indigo-600/30 border-indigo-500/20' : 'bg-indigo-50 border-indigo-100'
                    }`}>
                      <div className="flex gap-1.5">
                        <motion.span animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1 }} className="w-2 h-2 bg-indigo-400 rounded-full" />
                        <motion.span animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-2 h-2 bg-indigo-400 rounded-full" />
                        <motion.span animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-2 h-2 bg-indigo-400 rounded-full" />
                      </div>
                      <span className={`text-[10px] font-mono uppercase tracking-widest transition-all ${
                        theme === 'dark' ? 'text-indigo-300' : 'text-indigo-500'
                      }`}>Processing</span>
                    </div>
                  </motion.div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className={`relative p-6 md:p-8 backdrop-blur-xl border-t z-20 transition-all ${
                theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-zinc-50/50 border-zinc-200'
              }`}>
                <div className="relative max-w-3xl mx-auto group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition-opacity" />
                  <div className={`relative flex gap-3 border rounded-2xl p-2 transition-all ${
                    theme === 'dark' ? 'bg-black/60 border-white/10 focus-within:border-indigo-500/50' : 'bg-white border-zinc-200 focus-within:border-indigo-500/50 shadow-sm'
                  }`}>
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Ask the NTXA AI anything..."
                      className={`flex-1 bg-transparent px-4 py-3 outline-none text-right font-medium transition-colors ${
                        theme === 'dark' ? 'text-white placeholder:text-zinc-600' : 'text-zinc-900 placeholder:text-zinc-400'
                      }`}
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSendMessage}
                      disabled={isTyping || !userInput.trim()}
                      className="px-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all shadow-xl shadow-indigo-500/20 flex items-center justify-center"
                    >
                      <Send className="w-5 h-5 text-white" />
                    </motion.button>
                  </div>
                </div>
                <p className={`text-center mt-4 text-[9px] font-mono uppercase tracking-[0.3em] transition-colors ${
                  theme === 'dark' ? 'text-zinc-600' : 'text-zinc-400'
                }`}>
                  Secure encrypted channel • Powered by Gemini AI
                </p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* TikTok Promotion Section */}
      <section className="relative py-20 px-6 max-w-4xl mx-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={`border rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 transition-all ${
            theme === 'dark' ? 'bg-gradient-to-r from-zinc-900 to-black border-white/10' : 'bg-white border-zinc-200 shadow-xl'
          }`}
        >
          <div className="text-right space-y-4">
            <div className={`flex items-center gap-3 transition-colors ${theme === 'dark' ? 'text-brand-400' : 'text-zinc-900'}`}>
              <TikTokIcon className="w-8 h-8" />
              <h3 className={`text-3xl font-display font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>تابعني على تيك توك</h3>
            </div>
            <p className={`text-lg transition-colors ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              لا تفوت أحدث الشروحات والسكربتات الحصرية! سو متابعة وكن جزءاً من مجتمعنا التقني.
            </p>
          </div>
          
          <a 
            href="https://www.tiktok.com/@nt_xa"
            target="_blank"
            rel="noopener noreferrer"
            className={`px-10 py-4 rounded-2xl font-bold text-xl hover:scale-105 transition-all shadow-xl flex items-center gap-3 ${
              theme === 'dark' ? 'bg-white text-black' : 'bg-zinc-900 text-white'
            }`}
          >
            <TikTokIcon className="w-6 h-6" />
            متابعة
          </a>
        </motion.div>
      </section>

      {/* Discord Community Section */}
      <section className="relative py-10 px-6 max-w-4xl mx-auto z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={`border rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 transition-all ${
            theme === 'dark' ? 'bg-gradient-to-r from-indigo-900/40 to-black border-indigo-500/20' : 'bg-white border-zinc-200 shadow-xl'
          }`}
        >
          <div className="text-right space-y-4">
            <div className={`flex items-center gap-3 transition-colors ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'}`}>
              <DiscordIcon className="w-8 h-8" />
              <h3 className={`text-3xl font-display font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>مجتمع الديسكورد</h3>
            </div>
            <p className={`text-lg transition-colors ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
              انضم إلينا الآن للحصول على <span className={`font-bold transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`}>أفضل السكربتات</span> وأحدث الهاكات الحصرية. كن أول من يعرف بكل جديد!
            </p>
          </div>
          
          <a 
            href="https://discord.gg/NuTfXczX"
            target="_blank"
            rel="noopener noreferrer"
            className="px-10 py-4 text-white rounded-2xl font-bold text-xl hover:scale-105 transition-all shadow-xl flex items-center gap-3"
            style={{ backgroundColor: "#5865F2", boxShadow: "0 20px 25px -5px rgba(79, 70, 229, 0.2)" }}
          >
            <DiscordIcon className="w-6 h-6" />
            انضم الآن
          </a>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={`relative py-20 text-center border-t z-10 transition-all ${
        theme === 'dark' ? 'border-white/5' : 'border-zinc-200 bg-white/50'
      }`}>
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
            theme === 'dark' ? 'bg-zinc-900 border-white/5' : 'bg-white border-zinc-200 shadow-sm'
          }`}>
            <Terminal className={`w-5 h-5 transition-colors ${theme === 'dark' ? 'text-white' : 'text-zinc-900'}`} />
          </div>
          <span className={`text-2xl font-display font-bold tracking-tighter transition-colors ${
            theme === 'dark' ? 'text-white' : 'text-zinc-900'
          }`}>NTXA</span>
        </div>
        <p className={`text-sm transition-colors ${theme === 'dark' ? 'text-zinc-600' : 'text-zinc-400'}`}>
          © {new Date().getFullYear()} جميع الحقوق محفوظة لـ NTXA
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <a 
            href="https://www.tiktok.com/@nt_xa" 
            target="_blank" 
            rel="noopener noreferrer"
            className={`flex items-center gap-2 transition-colors group ${
              theme === 'dark' ? 'text-zinc-400 hover:text-white' : 'text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <TikTokIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">@nt_xa</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
