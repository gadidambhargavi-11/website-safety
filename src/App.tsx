import React, { useState, useEffect, useRef } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  Link, 
  useLocation,
  useNavigate
} from 'react-router-dom';
import { 
  Shield, 
  Search, 
  Mic, 
  MicOff, 
  History, 
  Languages, 
  Volume2, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Loader2,
  Trash2,
  ExternalLink,
  Info,
  Flag,
  Activity,
  Bell,
  QrCode,
  Home as HomeIcon,
  ChevronRight,
  User,
  Lock,
  Globe,
  Zap,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import jsQR from 'jsqr';
import { Language, UI_STRINGS, VerificationResult, IntrusionLog } from './types';
import { verifyContent, generateSpeech } from './services/gemini';
import { cn } from './lib/utils';

// --- Components ---

const Navbar = ({ language, setLanguage }: { language: Language, setLanguage: (l: Language) => void }) => {
  const t = UI_STRINGS[language];
  const location = useLocation();

  const navItems = [
    { path: '/', label: t.home, icon: HomeIcon },
    { path: '/phishing', label: t.phishing, icon: Search },
    { path: '/intrusion', label: t.intrusion, icon: Activity },
    { path: '/qr', label: t.qr, icon: QrCode },
    { path: '/alerts', label: t.alerts, icon: Bell },
  ];

  return (
    <nav className="bg-navy-950/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-110 transition-all duration-500">
            <Shield className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black tracking-tighter display-title hidden sm:block text-white">Secure<span className="text-cyan-400">Sphere</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={cn(
                "nav-link",
                location.pathname === item.path ? "nav-link-active" : "nav-link-inactive"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="appearance-none bg-white/5 border border-white/10 rounded-2xl px-5 py-2.5 pr-12 text-sm font-bold text-white focus:ring-2 focus:ring-cyan-500 cursor-pointer transition-all hover:bg-white/10 hover:border-white/20"
            >
              <option value="en" className="bg-navy-900">English</option>
              <option value="te" className="bg-navy-900">తెలుగు</option>
              <option value="hi" className="bg-navy-900">हिन्दी</option>
              <option value="ta" className="bg-navy-900">தமிழ்</option>
            </select>
            <Languages className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>
    </nav>
  );
};

const MobileNav = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const location = useLocation();

  const navItems = [
    { path: '/', label: t.home, icon: HomeIcon },
    { path: '/phishing', label: t.phishing, icon: Search },
    { path: '/intrusion', label: t.intrusion, icon: Activity },
    { path: '/qr', label: t.qr, icon: QrCode },
    { path: '/alerts', label: t.alerts, icon: Bell },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-navy-950/90 backdrop-blur-xl border-t border-white/5 px-6 py-4 flex justify-between items-center z-50">
      {navItems.map((item) => (
        <Link 
          key={item.path}
          to={item.path}
          className={cn(
            "flex flex-col items-center gap-1.5 transition-all duration-300",
            location.pathname === item.path ? "text-cyan-400 scale-110" : "text-slate-500"
          )}
        >
          <item.icon className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{item.label.split(' ')[0]}</span>
        </Link>
      ))}
    </div>
  );
};

const PageTransition = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

// --- Pages ---

const Home = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const navigate = useNavigate();

  const features = [
    { 
      title: t.phishing, 
      desc: 'Analyze URLs, emails, and messages for phishing attempts.', 
      icon: Search, 
      path: '/phishing',
      color: 'bg-blue-500'
    },
    { 
      title: t.intrusion, 
      desc: 'Simulate and monitor system logs for suspicious activity.', 
      icon: Activity, 
      path: '/intrusion',
      color: 'bg-indigo-500'
    },
    { 
      title: t.qr, 
      desc: 'Scan QR codes to verify their safety before opening.', 
      icon: QrCode, 
      path: '/qr',
      color: 'bg-purple-500'
    },
    { 
      title: t.alerts, 
      desc: 'Centralized dashboard for all detected security risks.', 
      icon: Bell, 
      path: '/alerts',
      color: 'bg-rose-500'
    },
  ];

  return (
    <div className="py-20 space-y-32">
      <section className="text-center space-y-8 px-4 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500/10 text-cyan-400 rounded-full text-xs font-black uppercase tracking-widest border border-cyan-500/20"
        >
          <Zap className="w-3.5 h-3.5" />
          Next-Gen Protection
        </motion.div>
        <h2 className="text-6xl md:text-8xl font-black text-white tracking-tight leading-[0.9] display-title">
          {t.tagline}
        </h2>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
          Sophisticated cybersecurity tools to safeguard your digital presence. 
          Analyze threats, monitor intrusions, and stay protected with AI.
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-6">
          <button 
            onClick={() => navigate('/phishing')}
            className="cyber-button-primary text-xl"
          >
            {t.getStarted}
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-4 max-w-7xl mx-auto">
        {features.map((f, i) => (
          <motion.div
            key={f.path}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => navigate(f.path)}
            className="group glass-card p-10 hover:border-cyan-500/50 hover:-translate-y-2 transition-all duration-500 cursor-pointer relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
            <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-8 text-white shadow-lg relative z-10", f.color)}>
              <f.icon className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors relative z-10">{f.title}</h3>
            <p className="text-slate-400 text-base font-medium leading-relaxed relative z-10">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      <section className="bg-navy-900/60 border border-white/5 rounded-[4rem] p-20 mx-4 text-center text-white space-y-8 overflow-hidden relative shadow-3xl">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-cyan-500 rounded-full blur-[150px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-violet-500 rounded-full blur-[150px]" />
        </div>
        <h3 className="text-5xl font-black relative z-10 display-title">Stay Ahead of Cyber Threats</h3>
        <p className="text-slate-400 max-w-2xl mx-auto text-xl font-medium relative z-10 leading-relaxed">
          Join a global community of users who trust SecureSphere for their daily digital safety. 
          Intelligent, seamless, and uncompromising protection.
        </p>
        <div className="flex justify-center gap-16 pt-8 relative z-10">
          <div className="text-center">
            <div className="text-5xl font-black text-cyan-400 glow-cyan">99.9%</div>
            <div className="text-xs uppercase tracking-[0.2em] font-black text-slate-500 mt-2">Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-5xl font-black text-violet-400 glow-violet">24/7</div>
            <div className="text-xs uppercase tracking-[0.2em] font-black text-slate-500 mt-2">Active</div>
          </div>
          <div className="text-center">
            <div className="text-5xl font-black text-teal-400">4+</div>
            <div className="text-xs uppercase tracking-[0.2em] font-black text-slate-500 mt-2">Languages</div>
          </div>
        </div>
      </section>
    </div>
  );
};

const PhishingDetection = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCheck = async (type: VerificationResult['type'] = 'text', audioData?: string) => {
    if (!input.trim() && !audioData && !imagePreview) return;
    setIsLoading(true);
    setResult(null);
    setAudioUrl(null);

    try {
      let imageData = undefined;
      let checkType = type;

      if (imagePreview) {
        imageData = imagePreview.split(',')[1];
        checkType = 'image';
      }

      const res = await verifyContent(input, checkType, language, imageData, audioData);
      setResult(res);
      // Save to history
      const history = JSON.parse(localStorage.getItem('securesphere_history') || '[]');
      localStorage.setItem('securesphere_history', JSON.stringify([res, ...history].slice(0, 20)));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          handleCheck('voice', base64);
        };
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const speak = async () => {
    if (!result) return;
    if (audioUrl) {
      if (isSpeaking) { audioRef.current?.pause(); setIsSpeaking(false); }
      else { audioRef.current?.play(); setIsSpeaking(true); }
      return;
    }
    setIsSpeaking(true);
    const url = await generateSpeech(result.explanation, language);
    if (url) setAudioUrl(url);
    else setIsSpeaking(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-white glow-cyan">{t.phishing}</h2>
        <p className="text-navy-300 font-medium">Analyze suspicious links, emails, or messages.</p>
      </div>

      <div className="glass-card p-8">
        <div className="relative mb-6">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.placeholder}
            className="w-full min-h-[180px] p-6 bg-navy-900/50 border-2 border-navy-700/50 rounded-3xl text-lg text-white placeholder:text-navy-500 focus:bg-navy-800 focus:border-cyan-500/50 focus:ring-0 transition-all resize-none font-medium"
          />
          
          {imagePreview && (
            <div className="mt-4 relative inline-block">
              <img src={imagePreview} alt="Preview" className="h-32 rounded-2xl border border-navy-700 shadow-sm" />
              <button 
                onClick={() => { setImageFile(null); setImagePreview(null); }}
                className="absolute -top-2 -right-2 bg-rose-500 text-white p-1 rounded-full shadow-lg hover:bg-rose-600 transition-colors"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="absolute bottom-4 right-4 flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-4 bg-navy-800 text-navy-200 rounded-2xl border border-navy-700 shadow-lg hover:bg-navy-700 transition-all flex items-center justify-center"
              title={t.uploadImage}
            >
              <Upload className="w-6 h-6" />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
              accept="image/*" 
            />
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={cn(
                "p-4 rounded-2xl transition-all shadow-lg flex items-center justify-center border",
                isRecording ? "bg-rose-500 border-rose-400 text-white animate-pulse" : "bg-navy-800 border-navy-700 text-navy-200 hover:bg-navy-700"
              )}
            >
              {isRecording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <button
          onClick={() => handleCheck()}
          disabled={isLoading || (!input.trim() && !imagePreview)}
          className="w-full cyber-button-primary justify-center text-xl"
        >
          {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
          {t.check}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-[2.5rem] p-8 border shadow-2xl backdrop-blur-md",
              result.status === 'Safe' && "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
              result.status === 'Suspicious' && "bg-amber-500/10 border-amber-500/30 text-amber-400",
              (result.status === 'Phishing' || result.status === 'Danger') && "bg-rose-500/10 border-rose-500/30 text-rose-400"
            )}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg",
                  result.status === 'Safe' && "bg-emerald-500 shadow-emerald-500/20",
                  result.status === 'Suspicious' && "bg-amber-500 shadow-amber-500/20",
                  (result.status === 'Phishing' || result.status === 'Danger') && "bg-rose-500 shadow-rose-500/20"
                )}>
                  {result.status === 'Safe' && <CheckCircle2 className="w-10 h-10" />}
                  {result.status === 'Suspicious' && <AlertTriangle className="w-10 h-10" />}
                  {(result.status === 'Phishing' || result.status === 'Danger') && <XCircle className="w-10 h-10" />}
                </div>
                <div>
                  <h3 className="text-3xl font-black uppercase tracking-tight font-display">
                    {result.status === 'Phishing' ? t.phishingStatus : t[result.status.toLowerCase()]}
                  </h3>
                  <p className="font-bold opacity-60">{t.confidence}: {result.confidence}%</p>
                </div>
              </div>
              <button onClick={speak} className="p-4 bg-navy-800/50 rounded-2xl border border-white/10 shadow-sm hover:bg-navy-700 transition-all">
                {isSpeaking ? <Loader2 className="w-6 h-6 animate-spin text-white" /> : <Volume2 className="w-6 h-6 text-white" />}
              </button>
            </div>

            <div className="bg-navy-950/40 backdrop-blur-sm rounded-3xl p-6 border border-white/5 mb-4">
              <div className="flex items-center gap-2 mb-3 text-navy-400 font-black text-xs uppercase tracking-widest">
                <Info className="w-4 h-4" />
                {t.explanation}
              </div>
              <p className="text-lg font-medium leading-relaxed text-navy-100">{result.explanation}</p>
            </div>

            <div className="bg-navy-950/40 backdrop-blur-sm rounded-3xl p-6 border border-white/5 mb-4">
              <div className="flex items-center gap-2 mb-3 text-navy-400 font-black text-xs uppercase tracking-widest">
                <Activity className="w-4 h-4" />
                {t.analysisPath}
              </div>
              <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-navy-200">{result.analysisPath}</div>
            </div>

            {result.correctReference && (
              <div className="bg-cyan-500/10 backdrop-blur-sm rounded-3xl p-6 border border-cyan-500/20 mb-8">
                <div className="flex items-center gap-2 mb-3 text-cyan-400 font-black text-xs uppercase tracking-widest">
                  <CheckCircle2 className="w-4 h-4" />
                  {t.correctReference}
                </div>
                <p className="text-sm font-bold text-cyan-300">{result.correctReference}</p>
              </div>
            )}

            {result.links.length > 0 && (
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest opacity-50 px-2 text-navy-400">{t.trustedSources}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.links.map((l, i) => (
                    <a key={i} href={l.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-5 bg-navy-900/50 hover:bg-navy-800 rounded-2xl border border-white/5 transition-all group">
                      <span className="font-bold truncate pr-4 text-white">{l.title}</span>
                      <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {audioUrl && <audio ref={audioRef} src={audioUrl} onEnded={() => setIsSpeaking(false)} className="hidden" />}
    </div>
  );
};

const IntrusionMonitoring = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const [logs, setLogs] = useState<IntrusionLog[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    const generateLog = () => {
      const isAnomalous = Math.random() > 0.85;
      const newLog: IntrusionLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        event: isAnomalous ? 'Suspicious Login Attempt' : 'System Access Authorized',
        ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
        location: isAnomalous ? 'Unknown (VPN Detected)' : 'Local Network',
        severity: isAnomalous ? 'High' : 'Low',
        status: isAnomalous ? 'Anomalous' : 'Normal',
      };
      setLogs(prev => [newLog, ...prev].slice(0, 10));
    };

    const interval = setInterval(generateLog, 3000);
    return () => clearInterval(interval);
  }, []);

  const [isReporting, setIsReporting] = useState(false);
  const [reportData, setReportData] = useState({ type: 'phishing', description: '' });

  const [showSuccess, setShowSuccess] = useState(false);

  const handleReport = () => {
    // Simulate reporting
    const alert: VerificationResult = {
      status: 'Suspicious',
      confidence: 100,
      explanation: `User reported threat: ${reportData.description}`,
      analysisPath: 'User-submitted report. Manual investigation required.',
      links: [],
      timestamp: Date.now(),
      input: `Reported ${reportData.type}`,
      type: 'text'
    };
    const history = JSON.parse(localStorage.getItem('securesphere_history') || '[]');
    localStorage.setItem('securesphere_history', JSON.stringify([alert, ...history].slice(0, 20)));
    setIsReporting(false);
    setReportData({ type: 'phishing', description: '' });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12 relative">
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-cyan-600 text-white px-8 py-4 rounded-2xl font-bold shadow-2xl flex items-center gap-3 border border-cyan-400/50"
          >
            <CheckCircle2 className="w-5 h-5" />
            Report submitted successfully!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isReporting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card p-10 max-w-lg w-full space-y-8 border-navy-700"
            >
              <h3 className="text-3xl font-black text-white font-display">{t.report}</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-navy-400 mb-3">Threat Type</label>
                  <select 
                    value={reportData.type}
                    onChange={(e) => setReportData({...reportData, type: e.target.value})}
                    className="w-full p-4 bg-navy-900 border border-navy-700 rounded-2xl font-bold text-white focus:ring-2 focus:ring-cyan-500 outline-none appearance-none"
                  >
                    <option value="phishing">Phishing Link/Email</option>
                    <option value="scam">Social Engineering Scam</option>
                    <option value="malware">Malware/Virus</option>
                    <option value="intrusion">Unauthorized Access</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black uppercase tracking-widest text-navy-400 mb-3">Description</label>
                  <textarea 
                    value={reportData.description}
                    onChange={(e) => setReportData({...reportData, description: e.target.value})}
                    placeholder="Provide details about the threat..."
                    className="w-full p-4 bg-navy-900 border border-navy-700 rounded-2xl font-medium text-white min-h-[140px] resize-none focus:ring-2 focus:ring-cyan-500 outline-none placeholder:text-navy-600"
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <button onClick={() => setIsReporting(false)} className="flex-1 cyber-button-secondary justify-center">Cancel</button>
                <button onClick={handleReport} disabled={!reportData.description} className="flex-1 cyber-button-primary justify-center disabled:opacity-50">Submit Report</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-5xl font-black text-white font-display glow-cyan">{t.intrusion}</h2>
          <div className="flex items-center gap-2 text-cyan-400 font-bold">
            <div className="w-2.5 h-2.5 bg-cyan-500 rounded-full animate-ping" />
            {t.monitoringActive}
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setIsReporting(true)}
            className="glass-card px-8 py-5 text-center hover:border-cyan-400 transition-all group rounded-3xl"
          >
            <Flag className="w-6 h-6 text-navy-400 mx-auto mb-2 group-hover:text-cyan-400 transition-colors" />
            <div className="text-[10px] uppercase font-black text-navy-400 tracking-widest group-hover:text-cyan-400">{t.report}</div>
          </button>
          <div className="glass-card px-8 py-5 text-center rounded-3xl">
            <div className="text-3xl font-black text-white">{logs.filter(l => l.status === 'Anomalous').length}</div>
            <div className="text-[10px] uppercase font-black text-rose-500 tracking-widest mt-1">Anomalies</div>
          </div>
          <div className="glass-card px-8 py-5 text-center rounded-3xl">
            <div className="text-3xl font-black text-white">{logs.length}</div>
            <div className="text-[10px] uppercase font-black text-navy-400 tracking-widest mt-1">Total Events</div>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden !rounded-[2.5rem] border-navy-800">
        <div className="p-8 border-b border-navy-800 flex items-center justify-between bg-navy-900/50">
          <h3 className="text-white font-bold flex items-center gap-3">
            <Activity className="w-6 h-6 text-cyan-400" />
            {t.logs}
          </h3>
          <span className="text-navy-400 text-[10px] font-black tracking-widest uppercase">Live Data Stream</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-navy-400 text-[10px] uppercase font-black tracking-[0.2em] border-b border-navy-800">
                <th className="px-8 py-5">Timestamp</th>
                <th className="px-8 py-5">Event</th>
                <th className="px-8 py-5">Source IP</th>
                <th className="px-8 py-5">Location</th>
                <th className="px-8 py-5">Severity</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              <AnimatePresence initial={false}>
                {logs.map((log) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                      "border-b border-navy-800/50 transition-colors",
                      log.status === 'Anomalous' ? "bg-rose-500/10 hover:bg-rose-500/20" : "hover:bg-navy-800/50"
                    )}
                  >
                    <td className="px-8 py-5 text-navy-400 font-mono text-xs">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        {log.status === 'Anomalous' && <AlertTriangle className="w-4 h-4 text-rose-500" />}
                        <span className={log.status === 'Anomalous' ? "text-rose-400 font-bold" : "text-navy-100"}>
                          {log.event}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-navy-300 font-mono">{log.ip}</td>
                    <td className="px-8 py-5 text-navy-300">{log.location}</td>
                    <td className="px-8 py-5">
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                        log.severity === 'High' ? "bg-rose-500/20 text-rose-400" : "bg-cyan-500/20 text-cyan-400"
                      )}>
                        {log.severity}
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const QRScanner = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [qrContent, setQrContent] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setResult(null);
    setQrContent(null);
    setError(null);

    const reader = new FileReader();
    reader.onerror = () => {
      setError("Failed to read the file.");
      setIsLoading(false);
    };
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => {
        setError("Failed to load the image.");
        setIsLoading(false);
      };
      img.onload = async () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_SIZE = 1024;
          let width = img.width;
          let height = img.height;
          
          if (width > MAX_SIZE || height > MAX_SIZE) {
            if (width > height) {
              height = (height / width) * MAX_SIZE;
              width = MAX_SIZE;
            } else {
              width = (width / height) * MAX_SIZE;
              height = MAX_SIZE;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            setError("Could not create canvas context.");
            setIsLoading(false);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const imageData = ctx.getImageData(0, 0, width, height);
          const base64Image = (event.target?.result as string).split(',')[1];
          
          if (imageData) {
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code) {
              setQrContent(code.data);
              try {
                const res = await verifyContent(code.data, 'qr', language);
                setResult(res);
                // Save to history
                const history = JSON.parse(localStorage.getItem('securesphere_history') || '[]');
                localStorage.setItem('securesphere_history', JSON.stringify([res, ...history].slice(0, 20)));
              } catch (err) { 
                console.error(err);
                setError("Failed to analyze QR content. Please try again.");
              }
            } else {
              // Fallback to Gemini for decoding if jsQR fails
              try {
                const res = await verifyContent("Decode and analyze QR", 'qr', language, base64Image);
                setResult(res);
                setQrContent(res.input || "Decoded by AI");
                // Save to history
                const history = JSON.parse(localStorage.getItem('securesphere_history') || '[]');
                localStorage.setItem('securesphere_history', JSON.stringify([res, ...history].slice(0, 20)));
              } catch (err) {
                console.error(err);
                setError("No QR code found in the image. Please ensure the QR code is clear and well-lit.");
              }
            }
          }
        } catch (err) {
          console.error(err);
          setError("An error occurred while processing the image.");
        } finally {
          setIsLoading(false);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="p-6 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-3xl font-bold flex items-center gap-3 shadow-lg backdrop-blur-md"
          >
            <AlertTriangle className="w-6 h-6" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="text-center space-y-3">
        <h2 className="text-5xl font-black text-white font-display glow-cyan">{t.qr}</h2>
        <p className="text-navy-300 text-lg font-medium">Scan QR codes to verify their safety.</p>
      </div>

      <div className="glass-card p-16 text-center space-y-10">
        <div className="w-40 h-40 bg-navy-900 rounded-[2.5rem] flex items-center justify-center mx-auto text-cyan-400 shadow-inner border border-navy-700">
          <QrCode className="w-20 h-20" />
        </div>
        
        <div className="space-y-4">
          <h3 className="text-3xl font-bold text-white font-display">Upload QR Code Image</h3>
          <p className="text-navy-300 max-w-sm mx-auto text-lg font-medium leading-relaxed">
            We will decode the QR code and analyze the hidden content for potential threats.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="cyber-button-primary mx-auto text-xl px-12"
        >
          {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
          {t.qrUpload}
        </button>
        <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "rounded-[3rem] p-10 border shadow-2xl backdrop-blur-md",
              result.status === 'Safe' && "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
              result.status === 'Suspicious' && "bg-amber-500/10 border-amber-500/30 text-amber-400",
              (result.status === 'Phishing' || result.status === 'Danger') && "bg-rose-500/10 border-rose-500/30 text-rose-400"
            )}
          >
            <div className="flex items-center gap-6 mb-8">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl",
                result.status === 'Safe' && "bg-emerald-500 shadow-emerald-500/20",
                result.status === 'Suspicious' && "bg-amber-500 shadow-amber-500/20",
                (result.status === 'Phishing' || result.status === 'Danger') && "bg-rose-500 shadow-rose-500/20"
              )}>
                {result.status === 'Safe' && <CheckCircle2 className="w-8 h-8" />}
                {result.status === 'Suspicious' && <AlertTriangle className="w-8 h-8" />}
                {(result.status === 'Phishing' || result.status === 'Danger') && <XCircle className="w-8 h-8" />}
              </div>
              <div>
                <h3 className="text-3xl font-black uppercase tracking-tight font-display">
                  {result.status === 'Phishing' ? t.phishingStatus : t[result.status.toLowerCase()] || result.status}
                </h3>
                <p className="font-bold opacity-60">Decoded: <span className="font-mono text-sm bg-navy-950/40 px-2 py-0.5 rounded-md text-cyan-300">{qrContent}</span></p>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-navy-950/40 p-8 rounded-[2rem] border border-white/5">
                <div className="flex items-center gap-2 mb-3 text-navy-400 font-black text-xs uppercase tracking-widest">
                  <Info className="w-4 h-4" />
                  {t.explanation}
                </div>
                <p className="text-xl font-medium leading-relaxed text-navy-100">{result.explanation}</p>
              </div>

              <div className="bg-navy-950/40 p-8 rounded-[2rem] border border-white/5">
                <div className="flex items-center gap-2 mb-3 text-navy-400 font-black text-xs uppercase tracking-widest">
                  <Activity className="w-4 h-4" />
                  {t.analysisPath}
                </div>
                <div className="text-sm font-medium leading-relaxed whitespace-pre-wrap text-navy-200">{result.analysisPath}</div>
              </div>

              {result.correctReference && (
                <div className="bg-cyan-500/10 p-8 rounded-[2rem] border border-cyan-500/20">
                  <div className="flex items-center gap-2 mb-3 text-cyan-400 font-black text-xs uppercase tracking-widest">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.correctReference}
                  </div>
                  <p className="text-sm font-bold text-cyan-300">{result.correctReference}</p>
                </div>
              )}

              {result.links && result.links.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest opacity-50 px-2 text-navy-400">{t.trustedSources}</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {result.links.map((l, i) => (
                      <a key={i} href={l.url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-5 bg-navy-900/50 hover:bg-navy-800 rounded-2xl border border-white/5 transition-all group">
                        <span className="font-bold truncate pr-4 text-white">{l.title}</span>
                        <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SecurityAlerts = ({ language }: { language: Language }) => {
  const t = UI_STRINGS[language];
  const [history, setHistory] = useState<VerificationResult[]>([]);

  useEffect(() => {
    const h = JSON.parse(localStorage.getItem('securesphere_history') || '[]');
    setHistory(h);
  }, []);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('securesphere_history');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <div className="flex items-center justify-between">
        <h2 className="text-5xl font-black text-white font-display glow-cyan">{t.alerts}</h2>
        {history.length > 0 && (
          <button onClick={clearHistory} className="text-rose-400 font-bold text-sm flex items-center gap-2 hover:underline">
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="glass-card p-8 rounded-[2rem] border-navy-800">
          <div className="text-4xl font-black text-rose-500 font-display">{history.filter(h => h.status === 'Phishing' || h.status === 'Danger').length}</div>
          <div className="text-[10px] uppercase font-black text-navy-400 tracking-widest mt-2">High Severity</div>
        </div>
        <div className="glass-card p-8 rounded-[2rem] border-navy-800">
          <div className="text-4xl font-black text-amber-500 font-display">{history.filter(h => h.status === 'Suspicious').length}</div>
          <div className="text-[10px] uppercase font-black text-navy-400 tracking-widest mt-2">Medium Severity</div>
        </div>
        <div className="glass-card p-8 rounded-[2rem] border-navy-800">
          <div className="text-4xl font-black text-emerald-500 font-display">{history.filter(h => h.status === 'Safe').length}</div>
          <div className="text-[10px] uppercase font-black text-navy-400 tracking-widest mt-2">Low Severity</div>
        </div>
      </div>

      <div className="space-y-6">
        {history.length === 0 ? (
          <div className="text-center py-32 glass-card !bg-navy-900/20 !border-dashed !border-navy-800 rounded-[3rem]">
            <Bell className="w-16 h-16 text-navy-800 mx-auto mb-6" />
            <p className="text-navy-500 font-bold text-2xl font-display">{t.noAlerts}</p>
          </div>
        ) : (
          history.map((alert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "p-8 rounded-[2.5rem] border flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-xl transition-all hover:scale-[1.01] backdrop-blur-md",
                alert.status === 'Safe' ? "bg-emerald-500/10 border-emerald-500/30" : 
                alert.status === 'Suspicious' ? "bg-amber-500/10 border-amber-500/30" : "bg-rose-500/10 border-rose-500/30"
              )}
            >
              <div className="flex items-center gap-6">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg",
                  alert.status === 'Safe' ? "bg-emerald-500 shadow-emerald-500/20" : 
                  alert.status === 'Suspicious' ? "bg-amber-500 shadow-amber-500/20" : "bg-rose-500 shadow-rose-500/20"
                )}>
                  {alert.status === 'Safe' ? <CheckCircle2 className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8" />}
                </div>
                <div>
                  <h4 className="font-black text-white uppercase tracking-tight text-lg font-display">{alert.status} Threat Detected</h4>
                  <p className="text-xs text-navy-400 font-bold mt-1">{new Date(alert.timestamp).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex-1 md:px-10">
                <p className="text-base font-medium text-navy-200 line-clamp-2 leading-relaxed">{alert.explanation}</p>
              </div>
              <div className="flex items-center gap-4">
                <button className="cyber-button-secondary py-2.5 px-6 text-xs">
                  {t.action}
                </button>
                <button className="p-3 text-navy-400 hover:text-rose-400 transition-colors bg-navy-800 rounded-xl shadow-sm border border-white/5">
                  <Flag className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [language, setLanguage] = useState<Language>('en');

  return (
    <Router>
      <div className="min-h-screen bg-navy-950 text-white font-sans selection:bg-cyan-500/30 pb-24 md:pb-0">
        <Navbar language={language} setLanguage={setLanguage} />
        
        <main className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<PageTransition><Home language={language} /></PageTransition>} />
              <Route path="/phishing" element={<PageTransition><PhishingDetection language={language} /></PageTransition>} />
              <Route path="/intrusion" element={<PageTransition><IntrusionMonitoring language={language} /></PageTransition>} />
              <Route path="/qr" element={<PageTransition><QRScanner language={language} /></PageTransition>} />
              <Route path="/alerts" element={<PageTransition><SecurityAlerts language={language} /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </main>

        <MobileNav language={language} />

        <footer className="max-w-7xl mx-auto px-4 py-16 border-t border-navy-900 flex flex-col md:flex-row items-center justify-between gap-8 text-navy-400 text-sm font-bold">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-500" />
            <span className="tracking-tighter text-white">SECURE<span className="text-cyan-500">SPHERE</span></span>
          </div>
          <p>© 2026 SecureSphere • Advanced Cybersecurity Protection</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-cyan-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-cyan-400 transition-colors">Contact</a>
          </div>
        </footer>
      </div>
    </Router>
  );
}
