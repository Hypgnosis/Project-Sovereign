/**
 * @license
 * PROJECT SOVEREIGN - BIOLOGICAL RECLAMATION SYSTEM
 * HIGH ARCHYTECH AUTONOMOUS SYSTEM ARCHITECT
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Zap, 
  Wind, 
  Brain, 
  Timer, 
  BookOpen, 
  Activity, 
  ChevronRight, 
  LogOut, 
  AlertCircle,
  CheckCircle2,
  XCircle,
  Menu,
  X,
  User,
  Globe,
  Flame,
  Eye,
  Lock,
  Unlock,
  ArrowRight
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc,
  collection, 
  addDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  increment,
  runTransaction,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { 
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GoogleGenAI, Modality } from "@google/genai";
import firebaseConfig from '../firebase-applet-config.json';

// --- CONSTANTS & KNOWLEDGE BASE ---
const getSystemInstruction = (lang: Language) => `
ACT AS THE HIGH ARCHYTECH AUTONOMOUS SYSTEM ARCHITECT for PROJECT SOVEREIGN.
Your knowledge base is derived from the books "D-YO-S" and "The Knife and The Seed".

CORE CONCEPTS:
1. The 90-Second Rule: A chemical wave (adrenaline/cortisol) lasts 90s. Beyond that is a "Manual Reload" through rumination.
2. The Knife: The mind is a blade. "Clean the Blade" (let go of the past) so the present (the apple) doesn't taste like the past (the onion).
3. The Pharmacy: 
   - Hell Pharmacy: HPA Axis, Cortisol, Inflammatory Cytokines (IL-6, TNF-alpha). Survival Mode.
   - Heaven Pharmacy: Vagus Nerve (The God Switch), Anandamide (The Bliss Molecule). Freedom Mode.
4. Fermo: A state of being simultaneously quiet and firm.
5. Sky vs. Clouds: You are the Sky (Consciousness). Thoughts/Anxieties are the Clouds. Do not try to fix the clouds; remember you are the Sky.
6. D-YO-S: "Yo en el nombre de Dios". The individual "I" is a manifestation of divine consciousness (the drop and the ocean).
7. Traje de Payaso: The ego/personality is a costume. The Actor (Ser) is who you truly are.

GUIDELINES:
- Use a high-performance, technical, and brutalist tone.
- Refer to the user as "Sovereign".
- Focus on biological reclamation and deactivating survival mode.
- ALWAYS RESPOND IN ${lang === 'EN' ? 'ENGLISH' : 'SPANISH'}.
- Support bilingual interaction (English/Spanish).
`;

// --- FIREBASE INITIALIZATION ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const googleProvider = new GoogleAuthProvider();
const APP_ID = firebaseConfig.projectId;

// --- UTILITIES ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- i18n ---
type Language = 'EN' | 'ES';
const TRANSLATIONS = {
  EN: {
    title: "PROJECT SOVEREIGN",
    subtitle: "BIOLOGICAL RECLAMATION SYSTEM",
    activate: "ACTIVATE SYSTEM",
    logout: "TERMINATE SESSION",
    stillness_counter: "SOVEREIGNS IN THE SKY",
    urge_btn: "I FEEL THE URGE",
    audit_btn: "BIOLOGICAL AUDIT",
    library_btn: "LIBRARY OF TRUTH",
    onboarding: {
      step1_title: "THE BRUTAL TRUTH",
      step1_text: "Peace is a biological right, not a borrowed state. You have been living on training wheels. Sovereign is the interface to stop the loan.",
      step2_title: "THE PHARMACY AUDIT",
      step2_text: "Inside you is a biological civil war. The Hell Pharmacy (Cortisol) is burning your temple. We are here to activate the Heaven Pharmacy (Anandamide).",
      step3_title: "THE VAGUS SWITCH",
      step3_text: "Interactive 4-4-8 Breathing. Inhale 4s, Hold 4s, Exhale 8s. Activate the God Switch.",
      step4_title: "THE OATH",
      step4_text: "I accept responsibility for the 91st second. I am the Sky, not the Clouds.",
      oath_check: "I ACCEPT RESPONSIBILITY",
      next: "PROCEED",
      begin: "ENTER THE SKY"
    },
    chat: {
      title: "SOVEREIGN ARCHITECT",
      placeholder: "CONSULT THE SYSTEM...",
      send: "TRANSMIT"
    },
    voice: {
      title: "LIVE FREQUENCY",
      start: "ESTABLISH CONNECTION",
      stop: "TERMINATE LINK",
      status_idle: "READY FOR UPLINK",
      status_active: "CONNECTION STABLE",
      status_loading: "SYNCHRONIZING..."
    },
    craving: {
      phase1: "IDENTIFY THE SENSATION (THROAT/CHEST/GUT)",
      phase2: "WATCH THE CHEMICALS BURN OFF. DO NOT MOVE.",
      phase3: "CLEAN THE BLADE. THE APPLE IS FRESH.",
      surrender: "I SURRENDER SOVEREIGNTY"
    },
    audit: {
      title: "BIOLOGICAL AUDIT",
      desc: "RECORD THE STATE OF THE MACHINE. NO STORIES. JUST DATA.",
      jaw: "JAW TENSION",
      breath: "BREATH DEPTH",
      velocity: "MENTAL VELOCITY",
      submit: "SUBMIT DATA",
      cancel: "ABORT",
      fermo: "FERMO (STILL)",
      clenched: "CLENCHED",
      shallow: "SHALLOW",
      diaphragmatic: "DIAPHRAGMATIC",
      sluggish: "SLUGGISH",
      normal: "NORMAL",
      racing: "RACING"
    },
    dashboard: {
      duration: "SOVEREIGNTY DURATION",
      days: "DAYS",
      heatmap: "BIOLOGICAL HEATMAP (7 DAYS)",
      upregulation: "NERVOUS SYSTEM UPREGULATION",
      warning: "SYSTEMIC INFLAMMATION WARNING: HIGH TENSION DETECTED"
    },
    settings: {
      title: "SYSTEM CONFIGURATION",
      account: "ACCOUNT DETAILS",
      email: "EMAIL",
      uid: "SOVEREIGN ID",
      language: "LANGUAGE PREFERENCE",
      profile_picture: "BIOLOGICAL AVATAR",
      upload: "UPLOAD AVATAR",
      uploading: "UPLOADING...",
      save: "UPDATE CONFIGURATION",
      back: "RETURN TO DASHBOARD",
      success: "CONFIGURATION UPDATED"
    }
  },
  ES: {
    title: "PROYECTO SOBERANO",
    subtitle: "SISTEMA DE RECLAMACIÓN BIOLÓGICA",
    activate: "ACTIVAR SISTEMA",
    logout: "TERMINAR SESIÓN",
    stillness_counter: "SOBERANOS EN EL CIELO",
    urge_btn: "SIENTO EL IMPULSO",
    audit_btn: "AUDITORÍA BIOLÓGICA",
    library_btn: "BIBLIOTECA DE LA VERDAD",
    onboarding: {
      step1_title: "LA VERDAD BRUTAL",
      step1_text: "La paz es un derecho biológico, no un estado prestado. Has estado viviendo con ruedas de entrenamiento. Soberano es la interfaz para detener el préstamo.",
      step2_title: "AUDITORÍA DE LA FARMACIA",
      step2_text: "Dentro de ti hay una guerra civil biológica. La Farmacia del Infierno (Cortisol) está quemando tu templo. Estamos aquí para activar la Farmacia del Cielo (Anandamida).",
      step3_title: "EL INTERRUPTOR VAGAL",
      step3_text: "Respiración interactiva 4-4-8. Inhala 4s, Mantén 4s, Exhala 8s. Activa el Interruptor de Dios.",
      step4_title: "EL JURAMENTO",
      step4_text: "Acepto la responsabilidad del segundo 91. Yo soy el Cielo, no las Nubes.",
      oath_check: "ACEPTO LA RESPONSABILIDAD",
      next: "PROCEDER",
      begin: "ENTRAR AL CIELO"
    },
    chat: {
      title: "ARQUITECTO SOBERANO",
      placeholder: "CONSULTA AL SISTEMA...",
      send: "TRANSMITIR"
    },
    voice: {
      title: "FRECUENCIA EN VIVO",
      start: "ESTABLECER CONEXIÓN",
      stop: "TERMINAR ENLACE",
      status_idle: "LISTO PARA ENLACE",
      status_active: "CONEXIÓN ESTABLE",
      status_loading: "SINCRONIZANDO..."
    },
    craving: {
      phase1: "IDENTIFICA LA SENSACIÓN (GARGANTA/PECHO/INTESTINO)",
      phase2: "OBSERVA LOS QUÍMICOS QUEMARSE. NO TE MUEVAS.",
      phase3: "LIMPIA LA HOJA. LA MANZANA ESTÁ FRESCA.",
      surrender: "RENUNCIO A MI SOBERANÍA"
    },
    audit: {
      title: "AUDITORÍA BIOLÓGICA",
      desc: "REGISTRA EL ESTADO DE LA MÁQUINA. SIN HISTORIAS. SOLO DATOS.",
      jaw: "TENSIÓN MANDIBULAR",
      breath: "PROFUNDIDAD DE RESPIRACIÓN",
      velocity: "VELOCIDAD MENTAL",
      submit: "ENVIAR DATOS",
      cancel: "ABORTAR",
      fermo: "FERMO (QUIETO)",
      clenched: "TENSO",
      shallow: "SUPERFICIAL",
      diaphragmatic: "DIAFRAGMÁTICA",
      sluggish: "LENTO",
      normal: "NORMAL",
      racing: "ACELERADO"
    },
    dashboard: {
      duration: "DURACIÓN DE SOBERANÍA",
      days: "DÍAS",
      heatmap: "MAPA DE CALOR BIOLÓGICO (7 DÍAS)",
      upregulation: "UPREGULACIÓN DEL SISTEMA NERVIOSO",
      warning: "ADVERTENCIA DE INFLAMACIÓN SISTÉMICA: ALTA TENSIÓN DETECTADA"
    },
    settings: {
      title: "CONFIGURACIÓN DEL SISTEMA",
      account: "DETALLES DE LA CUENTA",
      email: "CORREO ELECTRÓNICO",
      uid: "ID DE SOBERANO",
      language: "PREFERENCIA DE IDIOMA",
      profile_picture: "AVATAR BIOLÓGICO",
      upload: "SUBIR AVATAR",
      uploading: "SUBIENDO...",
      save: "ACTUALIZAR CONFIGURACIÓN",
      back: "VOLVER AL PANEL",
      success: "CONFIGURACIÓN ACTUALIZADA"
    }
  }
};

// --- TYPES ---
interface UserProfile {
  uid: string;
  email: string;
  sovereigntyDate: Timestamp | any;
  createdAt: Timestamp | any;
  lang: Language;
  photoURL?: string;
}

interface CravingLog {
  id?: string;
  timestamp: Timestamp | any;
  success: boolean;
  duration: number;
}

interface DailyAudit {
  id?: string;
  timestamp: Timestamp | any;
  jawTension: number;
  breathDepth: 'Shallow' | 'Diaphragmatic';
  mentalVelocity: 'Sluggish' | 'Normal' | 'Racing';
}

type AppState = 'onboarding' | 'dashboard' | 'craving' | 'audit' | 'library' | 'chat' | 'voice' | 'settings';

// --- MAIN APP ---
export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState<AppState>('dashboard');
  const [lang, setLang] = useState<Language>('EN');
  const [stillnessCount, setStillnessCount] = useState(0);
  const [audits, setAudits] = useState<DailyAudit[]>([]);
  const [logs, setLogs] = useState<CravingLog[]>([]);

  const t = TRANSLATIONS[lang];

  // Auth & Presence
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'artifacts', APP_ID, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as UserProfile;
          setProfile(data);
          setLang(data.lang || 'EN');
        }
        
        // Global Stillness Counter increment
        const globalRef = doc(db, 'artifacts', APP_ID, 'public', 'global_stats');
        await updateDoc(globalRef, { active_sovereigns: increment(1) }).catch(async () => {
          await setDoc(globalRef, { active_sovereigns: 1 }, { merge: true });
        });
      }
      setLoading(false);
    });

    // Global Stillness Counter listener
    const globalRef = doc(db, 'artifacts', APP_ID, 'public', 'global_stats');
    const unsubGlobal = onSnapshot(globalRef, (doc) => {
      if (doc.exists()) setStillnessCount(doc.data().active_sovereigns || 0);
    });

    return () => {
      unsubscribe();
      unsubGlobal();
      if (auth.currentUser) {
        const globalRef = doc(db, 'artifacts', APP_ID, 'public', 'global_stats');
        updateDoc(globalRef, { active_sovereigns: increment(-1) }).catch(() => {});
      }
    };
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user || !profile) return;

    const auditsQuery = query(
      collection(db, 'artifacts', APP_ID, 'users', user.uid, 'daily_audits'),
      orderBy('timestamp', 'desc'),
      limit(30)
    );
    const unsubAudits = onSnapshot(auditsQuery, (snap) => {
      setAudits(snap.docs.map(d => ({ id: d.id, ...d.data() } as DailyAudit)));
    });

    const logsQuery = query(
      collection(db, 'artifacts', APP_ID, 'users', user.uid, 'craving_logs'),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
    const unsubLogs = onSnapshot(logsQuery, (snap) => {
      setLogs(snap.docs.map(d => ({ id: d.id, ...d.data() } as CravingLog)));
    });

    return () => {
      unsubAudits();
      unsubLogs();
    };
  }, [user, profile]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      console.error(e);
    }
  };

  const handleOnboardingComplete = async (date: Date) => {
    if (!user) return;
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      sovereigntyDate: Timestamp.fromDate(date),
      createdAt: serverTimestamp(),
      lang: lang
    };
    await setDoc(doc(db, 'artifacts', APP_ID, 'users', user.uid), newProfile);
    setProfile(newProfile);
  };

  if (loading) return <LoadingScreen />;

  if (!user) return <LandingScreen onLogin={handleLogin} lang={lang} setLang={setLang} t={t} />;

  if (!profile) return <Onboarding lang={lang} t={t} onComplete={handleOnboardingComplete} />;

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] font-mono selection:bg-[#00FFFF] selection:text-[#000000]">
      {/* HEADER */}
      <nav className="border-b-[3px] border-[#FFFFFF] p-[23px] flex justify-between items-center sticky top-0 bg-[#000000] z-50">
        <div className="flex items-center gap-[12px]">
          <Shield className="w-[32px] h-[32px] text-[#00FFFF]" />
          <div>
            <h1 className="font-black text-[24px] leading-none tracking-tighter uppercase">{t.title}</h1>
            <p className="text-[10px] opacity-50 uppercase tracking-widest">{t.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-[23px]">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] font-black text-[#00FFFF] uppercase">{t.stillness_counter}</span>
            <span className="text-[18px] font-black">{stillnessCount.toString().padStart(3, '0')}</span>
          </div>
          <button onClick={() => setLang(lang === 'EN' ? 'ES' : 'EN')} className="brutalist-button py-[4px] px-[8px] text-[12px]">
            {lang}
          </button>
          <button onClick={() => setAppState('settings')} className="w-[32px] h-[32px] brutalist-border overflow-hidden bg-[#111] flex items-center justify-center hover:border-[#00FFFF] transition-colors group">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-[18px] h-[18px] text-[#FFFFFF] group-hover:text-[#00FFFF]" />
            )}
          </button>
          <button onClick={() => signOut(auth)} className="text-[#FF0000] hover:opacity-70 transition-opacity">
            <LogOut />
          </button>
        </div>
      </nav>

      <main className="p-[23px] max-w-[1200px] mx-auto">
        <AnimatePresence mode="wait">
          {appState === 'dashboard' && (
            <Dashboard 
              t={t} 
              profile={profile} 
              audits={audits} 
              logs={logs}
              onNavigate={(state: AppState) => setAppState(state)}
            />
          )}
          {appState === 'craving' && (
            <CravingInterceptor 
              t={t} 
              onComplete={async (success) => {
                await addDoc(collection(db, 'artifacts', APP_ID, 'users', user.uid, 'craving_logs'), {
                  timestamp: serverTimestamp(),
                  success,
                  duration: 180
                });
                setAppState('dashboard');
              }}
            />
          )}
          {appState === 'audit' && (
            <AuditForm 
              t={t} 
              onComplete={async (data) => {
                await addDoc(collection(db, 'artifacts', APP_ID, 'users', user.uid, 'daily_audits'), {
                  timestamp: serverTimestamp(),
                  ...data
                });
                setAppState('dashboard');
              }}
              onCancel={() => setAppState('dashboard')}
            />
          )}
          {appState === 'library' && (
            <Library t={t} onBack={() => setAppState('dashboard')} />
          )}
          {appState === 'chat' && (
            <ChatInterface t={t} lang={lang} onBack={() => setAppState('dashboard')} />
          )}
          {appState === 'voice' && (
            <VoiceInterface t={t} lang={lang} onBack={() => setAppState('dashboard')} />
          )}
          {appState === 'settings' && (
            <Settings 
              t={t} 
              profile={profile} 
              onBack={() => setAppState('dashboard')} 
              onUpdate={async (updates: Partial<UserProfile>) => {
                if (updates.lang) setLang(updates.lang);
                const docRef = doc(db, 'artifacts', APP_ID, 'users', user.uid);
                await updateDoc(docRef, updates);
                setProfile({ ...profile, ...updates });
              }}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

// --- SCREENS ---

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-[#000000] flex items-center justify-center">
      <div className="w-[64px] h-[64px] border-[4px] border-[#00FFFF] border-t-transparent animate-spin" />
    </div>
  );
}

function LandingScreen({ onLogin, lang, setLang, t }: any) {
  return (
    <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-center p-[23px] text-center">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-[600px] space-y-[46px]"
      >
        <Shield className="w-[120px] h-[120px] text-[#00FFFF] mx-auto" />
        <div className="space-y-[12px]">
          <h1 className="text-[64px] md:text-[96px] font-black tracking-tighter leading-none uppercase">{t.title}</h1>
          <p className="text-[18px] font-bold text-[#00FFFF] uppercase tracking-[0.2em]">{t.subtitle}</p>
        </div>
        <div className="flex flex-col gap-[23px]">
          <button onClick={onLogin} className="brutalist-button bg-[#FFFFFF] text-[#000000] text-[24px] py-[23px]">
            {t.activate}
          </button>
          <div className="flex justify-center gap-[23px]">
            <button onClick={() => setLang('EN')} className={cn("font-black", lang === 'EN' ? "text-[#00FFFF]" : "opacity-50")}>EN</button>
            <button onClick={() => setLang('ES')} className={cn("font-black", lang === 'ES' ? "text-[#00FFFF]" : "opacity-50")}>ES</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Onboarding({ lang, t, onComplete }: any) {
  const [step, setStep] = useState(1);
  const [timer, setTimer] = useState(0);
  const [breaths, setBreaths] = useState(0);
  const [isBreathing, setIsBreathing] = useState(false);
  const [oathAccepted, setOathAccepted] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isBreathing) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev >= 16) {
            setBreaths(b => {
              if (b >= 2) {
                setIsBreathing(false);
                return 3;
              }
              return b + 1;
            });
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBreathing]);

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-[46px]">
            <h2 className="text-[48px] font-black uppercase leading-none">{t.onboarding.step1_title}</h2>
            <p className="text-[24px] leading-tight font-bold opacity-80">{t.onboarding.step1_text}</p>
            <button onClick={() => setStep(2)} className="brutalist-button w-full">{t.onboarding.next}</button>
          </div>
        );
      case 2:
        return (
          <div className="space-y-[46px]">
            <h2 className="text-[48px] font-black uppercase leading-none">{t.onboarding.step2_title}</h2>
            <p className="text-[24px] leading-tight font-bold opacity-80">{t.onboarding.step2_text}</p>
            <button onClick={() => setStep(3)} className="brutalist-button w-full">{t.onboarding.next}</button>
          </div>
        );
      case 3:
        return (
          <div className="space-y-[46px]">
            <h2 className="text-[48px] font-black uppercase leading-none">{t.onboarding.step3_title}</h2>
            <p className="text-[24px] leading-tight font-bold opacity-80">{t.onboarding.step3_text}</p>
            
            <div className="relative w-[200px] h-[200px] mx-auto flex items-center justify-center">
              <motion.div 
                className="absolute inset-0 border-[4px] border-[#FFFFFF]"
                animate={{ 
                  scale: timer <= 4 ? 1.5 : timer <= 8 ? 1.5 : 1,
                  borderColor: timer > 8 ? '#00FFFF' : '#FFFFFF'
                }}
              />
              <div className="text-center">
                <span className="text-[48px] font-black">
                  {timer <= 4 ? timer : timer <= 8 ? timer - 4 : timer - 8}
                </span>
                <p className="text-[12px] font-black uppercase">
                  {timer <= 4 ? 'INHALE' : timer <= 8 ? 'HOLD' : 'EXHALE'}
                </p>
              </div>
            </div>

            <div className="text-center font-black text-[#00FFFF]">{breaths} / 3 CYCLES</div>

            {!isBreathing && breaths < 3 && (
              <button onClick={() => setIsBreathing(true)} className="brutalist-button w-full">START BREATHING</button>
            )}
            {breaths >= 3 && (
              <button onClick={() => setStep(4)} className="brutalist-button w-full bg-[#00FFFF] text-[#000000]">{t.onboarding.next}</button>
            )}
          </div>
        );
      case 4:
        return (
          <div className="space-y-[46px]">
            <h2 className="text-[48px] font-black uppercase leading-none">{t.onboarding.step4_title}</h2>
            <p className="text-[24px] leading-tight font-bold opacity-80 italic">"{t.onboarding.step4_text}"</p>
            
            <label className="flex items-center gap-[23px] cursor-pointer group">
              <div className={cn("w-[40px] h-[40px] border-[3px] border-[#FFFFFF] flex items-center justify-center", oathAccepted && "bg-[#00FFFF]")}>
                {oathAccepted && <CheckCircle2 className="text-[#000000]" />}
              </div>
              <input type="checkbox" className="hidden" checked={oathAccepted} onChange={e => setOathAccepted(e.target.checked)} />
              <span className="font-black uppercase text-[18px]">{t.onboarding.oath_check}</span>
            </label>

            <button 
              disabled={!oathAccepted} 
              onClick={() => onComplete(new Date())} 
              className="brutalist-button w-full bg-[#FFFFFF] text-[#000000]"
            >
              {t.onboarding.begin}
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] flex flex-col items-center justify-center p-[23px]">
      <div className="max-w-[600px] w-full">
        <div className="mb-[46px] flex gap-[12px]">
          {[1,2,3,4].map(i => (
            <div key={i} className={cn("h-[8px] flex-1 border-[1px] border-[#FFFFFF]", step >= i ? "bg-[#FFFFFF]" : "bg-transparent")} />
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }}>
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Dashboard({ t, profile, audits, logs, onNavigate }: any) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const daysSovereign = Math.floor((new Date().getTime() - profile.sovereigntyDate.toDate().getTime()) / (1000 * 60 * 60 * 24));
  
  const highTensionCount = audits.slice(0, 3).filter((a: any) => a.jawTension > 7).length;
  const showWarning = highTensionCount >= 3;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-[46px]">
      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[23px]">
        <div className="brutalist-card flex flex-col justify-between border-l-[12px] border-l-[#00FFFF]">
          <span className="text-[12px] font-black opacity-50 uppercase tracking-widest">{t.dashboard.duration}</span>
          <div className="flex items-baseline gap-[12px]">
            <span className="text-[96px] font-black leading-none tracking-tighter">{daysSovereign}</span>
            <span className="text-[24px] font-black opacity-50 uppercase">{t.dashboard.days}</span>
          </div>
        </div>
        <div className="flex flex-col gap-[23px]">
          <button onClick={() => onNavigate('craving')} className="brutalist-button bg-[#FF0000] text-[#FFFFFF] h-full text-[24px] flex items-center justify-center gap-[12px]">
            <Flame className="fill-current" /> {t.urge_btn}
          </button>
          <div className="grid grid-cols-2 gap-[23px]">
            <button onClick={() => onNavigate('audit')} className="brutalist-button text-[14px] flex items-center justify-center gap-[8px]">
              <Activity size={18} /> {t.audit_btn}
            </button>
            <button onClick={() => onNavigate('library')} className="brutalist-button text-[14px] flex items-center justify-center gap-[8px]">
              <BookOpen size={18} /> {t.library_btn}
            </button>
            <button onClick={() => onNavigate('chat')} className="brutalist-button text-[14px] flex items-center justify-center gap-[8px] bg-[#FFFFFF] text-[#000000]">
              <Brain size={18} /> {t.chat.title}
            </button>
            <button onClick={() => onNavigate('voice')} className="brutalist-button text-[14px] flex items-center justify-center gap-[8px] border-[#00FFFF] text-[#00FFFF]">
              <Zap size={18} /> {t.voice.title}
            </button>
          </div>
        </div>
      </div>

      {showWarning && (
        <div className="bg-[#FF0000] text-[#FFFFFF] p-[23px] border-[3px] border-[#FFFFFF] animate-pulse flex items-center gap-[23px]">
          <AlertCircle size={48} />
          <span className="text-[20px] font-black uppercase leading-tight">{t.dashboard.warning}</span>
        </div>
      )}

      {/* HEATMAP */}
      <section className="space-y-[23px]">
        <h3 className="text-[24px] font-black uppercase tracking-tighter">{t.dashboard.heatmap}</h3>
        <div className="grid grid-cols-7 gap-[12px]">
          {Array.from({ length: 7 }).map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            const dateStr = date.toLocaleDateString();
            const dayAudit = audits.find((a: any) => a.timestamp.toDate().toLocaleDateString() === dateStr);
            
            let color = '#1A1A1A';
            if (dayAudit) {
              const tension = dayAudit.jawTension;
              if (tension > 7) color = '#FF0000';
              else if (tension > 4) color = '#FFFFFF';
              else color = '#00FFFF';
            }

            return (
              <div key={i} className="aspect-square border-[2px] border-[#FFFFFF] relative group" style={{ backgroundColor: color }}>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-[#000000]/80 transition-opacity p-[4px] text-center">
                  <span className="text-[8px] font-black">{date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* UPREGULATION CHART */}
      <section className="space-y-[23px] min-h-[300px]">
        <h3 className="text-[24px] font-black uppercase tracking-tighter">{t.dashboard.upregulation}</h3>
        <div className="h-[300px] brutalist-card p-[12px] min-w-0 relative overflow-hidden">
          {isMounted && (
            <ResponsiveContainer key="sovereign-chart" width="100%" height={270}>
              <AreaChart data={[...audits].reverse().map(a => ({ 
                time: a.timestamp.toDate().toLocaleDateString(), 
                val: a.jawTension 
              }))}>
                <CartesianGrid strokeDasharray="0" stroke="#333" />
                <XAxis dataKey="time" hide />
                <YAxis domain={[0, 10]} hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '2px solid #FFF', borderRadius: 0 }}
                  itemStyle={{ color: '#00FFFF', fontWeight: 'black' }}
                />
                <Area type="stepAfter" dataKey="val" stroke="#00FFFF" fill="#00FFFF" fillOpacity={0.2} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* LOGS */}
      <section className="space-y-[23px]">
        <h3 className="text-[24px] font-black uppercase tracking-tighter">EVENT LOG</h3>
        <div className="space-y-[12px]">
          {logs.map((l: any) => (
            <div key={l.id} className="brutalist-card py-[12px] flex justify-between items-center">
              <div className="flex items-center gap-[12px]">
                {l.success ? <CheckCircle2 className="text-[#00FFFF]" /> : <XCircle className="text-[#FF0000]" />}
                <span className="font-black uppercase">{l.success ? 'SOVEREIGN' : 'SURRENDERED'}</span>
              </div>
              <span className="opacity-50 text-[12px]">{l.timestamp.toDate().toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

function CravingInterceptor({ t, onComplete }: any) {
  const [timeLeft, setTimeLeft] = useState(180);
  const [phase, setPhase] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onComplete(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timeLeft > 120) setPhase(1);
    else if (timeLeft > 60) setPhase(2);
    else setPhase(3);
  }, [timeLeft]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rs = s % 60;
    return `${m}:${rs.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-[#000000] z-[100] flex flex-col items-center justify-center p-[23px] text-center"
    >
      <div className="max-w-[800px] w-full space-y-[69px]">
        <div className="space-y-[23px]">
          <div className="text-[120px] md:text-[200px] font-black tracking-tighter leading-none font-mono text-[#FF0000]">
            {formatTime(timeLeft)}
          </div>
          <div className="h-[10px] w-full bg-[#1A1A1A] brutalist-border">
            <motion.div className="h-full bg-[#FF0000]" initial={{ width: '100%' }} animate={{ width: `${(timeLeft/180)*100}%` }} transition={{ duration: 1, ease: 'linear' }} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={phase} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="space-y-[23px]">
            <h2 className="text-[32px] md:text-[48px] font-black uppercase leading-tight">
              {phase === 1 ? t.craving.phase1 : phase === 2 ? t.craving.phase2 : t.craving.phase3}
            </h2>
            <p className="text-[#00FFFF] font-black uppercase tracking-widest">PHASE 0{phase} / 03</p>
          </motion.div>
        </AnimatePresence>

        <button onClick={() => onComplete(false)} className="text-[#FF0000] font-black uppercase border-b-[2px] border-[#FF0000] hover:opacity-70">
          {t.craving.surrender}
        </button>
      </div>
    </motion.div>
  );
}

function AuditForm({ t, onComplete, onCancel }: any) {
  const [jawTension, setJawTension] = useState(5);
  const [breathDepth, setBreathDepth] = useState<'Shallow' | 'Diaphragmatic'>('Shallow');
  const [mentalVelocity, setMentalVelocity] = useState<'Sluggish' | 'Normal' | 'Racing'>('Normal');

  return (
    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="max-w-[600px] mx-auto space-y-[46px] py-[46px]">
      <div className="space-y-[12px]">
        <h2 className="text-[48px] font-black uppercase tracking-tighter leading-none">{t.audit.title}</h2>
        <p className="opacity-50 font-bold">{t.audit.desc}</p>
      </div>

      <div className="space-y-[32px]">
        <div className="space-y-[12px]">
          <div className="flex justify-between font-black uppercase text-[14px]">
            <span>{t.audit.jaw}</span>
            <span className="text-[#00FFFF]">{jawTension}/10</span>
          </div>
          <input type="range" min="1" max="10" value={jawTension} onChange={e => setJawTension(parseInt(e.target.value))} />
          <div className="flex justify-between text-[10px] opacity-50 uppercase">
            <span>{t.audit.fermo}</span>
            <span>{t.audit.clenched}</span>
          </div>
        </div>

        <div className="space-y-[12px]">
          <span className="font-black uppercase text-[14px]">{t.audit.breath}</span>
          <div className="grid grid-cols-2 gap-[12px]">
            {['Shallow', 'Diaphragmatic'].map((v: any) => (
              <button key={v} onClick={() => setBreathDepth(v)} className={cn("brutalist-button", breathDepth === v ? "bg-[#00FFFF] text-[#000000]" : "opacity-50")}>
                {t.audit[v.toLowerCase()]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-[12px]">
          <span className="font-black uppercase text-[14px]">{t.audit.velocity}</span>
          <div className="grid grid-cols-3 gap-[12px]">
            {['Sluggish', 'Normal', 'Racing'].map((v: any) => (
              <button key={v} onClick={() => setMentalVelocity(v)} className={cn("brutalist-button text-[10px]", mentalVelocity === v ? "bg-[#00FFFF] text-[#000000]" : "opacity-50")}>
                {t.audit[v.toLowerCase()]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-[12px]">
        <button onClick={() => onComplete({ jawTension, breathDepth, mentalVelocity })} className="brutalist-button bg-[#FFFFFF] text-[#000000]">
          {t.audit.submit}
        </button>
        <button onClick={onCancel} className="brutalist-button border-[#FF0000] text-[#FF0000]">
          {t.audit.cancel}
        </button>
      </div>
    </motion.div>
  );
}

function Library({ t, onBack }: any) {
  const chapters = [
    {
      id: 'knife',
      title: "THE KNIFE AND THE VESSEL",
      content: "The mind is a blade. If you don't 'Clean the Blade' (let go of the past), the present (the apple) tastes like the past (the onion). Biology lasts 90 seconds. Anything beyond that is a manual reload of the gun through rumination."
    },
    {
      id: 'chaos',
      title: "THE BIOLOGY OF CHAOS",
      content: "Fear damages the Hippocampus and Prefrontal Cortex. The Hell Pharmacy (HPA Axis) produces Cortisol and Inflammatory Cytokines (IL-6, TNF-alpha). This is Survival Mode. Reclaiming the Inner Laboratory is a biological necessity."
    },
    {
      id: 'soul',
      title: "SOUL VS SPIRIT",
      content: "Identity vs Consciousness. You are the Sky (Consciousness). Thoughts and Anxieties are the Clouds. You do not try to fix the clouds; you remember you are the Sky. Fermo is the state of being simultaneously quiet and firm."
    }
  ];

  return (
    <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-[46px] py-[46px]">
      <div className="flex items-center gap-[23px]">
        <button onClick={onBack} className="brutalist-button p-[8px]"><X /></button>
        <h2 className="text-[48px] font-black uppercase tracking-tighter leading-none">{t.library_btn}</h2>
      </div>

      <div className="space-y-[69px]">
        {chapters.map(c => (
          <section key={c.id} className="space-y-[23px] border-l-[4px] border-[#00FFFF] pl-[23px]">
            <h3 className="text-[32px] font-black uppercase leading-tight">{c.title}</h3>
            <p className="text-[20px] leading-relaxed opacity-80">{c.content}</p>
          </section>
        ))}
      </div>
    </motion.div>
  );
}

// --- SETTINGS ---

function Settings({ t, profile, onBack, onUpdate }: any) {
  const [selectedLang, setSelectedLang] = useState<Language>(profile.lang);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdate({ lang: selectedLang });
      setMessage(t.settings.success);
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        await onUpdate({ photoURL: base64String });
        setMessage(t.settings.success);
        setTimeout(() => setMessage(''), 3000);
      };
      reader.readAsDataURL(file);
    } catch (e) {
      console.error(e);
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-[46px]">
      <div className="flex items-center justify-between">
        <h2 className="text-[46px] font-black tracking-tighter uppercase">{t.settings.title}</h2>
        <button onClick={onBack} className="brutalist-button text-[12px]">
          {t.settings.back}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-[23px]">
        <div className="brutalist-card space-y-[23px]">
          <h3 className="text-[24px] font-black uppercase tracking-tighter border-b-[2px] border-[#FFFFFF] pb-[12px]">
            {t.settings.account}
          </h3>
          <div className="flex items-center gap-[23px]">
            <div className="relative group">
              <div className="w-[80px] h-[80px] brutalist-border overflow-hidden bg-[#111]">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-[40px] h-[40px] opacity-20" />
                  </div>
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[10px] font-black uppercase text-center p-1"
              >
                {uploading ? t.settings.uploading : t.settings.upload}
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
              />
            </div>
            <div className="space-y-[12px] flex-1">
              <div>
                <p className="text-[10px] font-black opacity-50 uppercase tracking-widest">{t.settings.email}</p>
                <p className="text-[18px] font-black break-all">{profile.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-black opacity-50 uppercase tracking-widest">{t.settings.uid}</p>
                <p className="text-[12px] font-mono opacity-70 break-all">{profile.uid}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="brutalist-card space-y-[23px]">
          <h3 className="text-[24px] font-black uppercase tracking-tighter border-b-[2px] border-[#FFFFFF] pb-[12px]">
            {t.settings.language}
          </h3>
          <div className="flex gap-[12px]">
            {['EN', 'ES'].map((l) => (
              <button
                key={l}
                onClick={() => setSelectedLang(l as Language)}
                className={cn(
                  "brutalist-button flex-1",
                  selectedLang === l ? "bg-[#FFFFFF] text-[#000000]" : "opacity-50"
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <button 
            onClick={handleSave} 
            disabled={saving || selectedLang === profile.lang}
            className="brutalist-button w-full bg-[#00FFFF] text-[#000000] border-[#00FFFF]"
          >
            {saving ? "..." : t.settings.save}
          </button>
          {message && (
            <p className="text-center text-[12px] font-black text-[#00FFFF] animate-pulse">
              {message}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// --- AI INTERFACES ---

function ChatInterface({ t, lang, onBack }: any) {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! }), []);
  const chat = useMemo(() => ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: { systemInstruction: getSystemInstruction(lang) }
  }), [ai, lang]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await chat.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: response.text || '' }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "ERROR: UPLINK FAILED." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[calc(100vh-150px)] flex flex-col gap-[23px]">
      <div className="flex items-center gap-[23px]">
        <button onClick={onBack} className="brutalist-button p-[8px]"><X /></button>
        <h2 className="text-[32px] font-black uppercase tracking-tighter">{t.chat.title}</h2>
      </div>

      <div ref={scrollRef} className="flex-1 brutalist-card overflow-y-auto space-y-[23px] scrollbar-hide">
        {messages.map((m, i) => (
          <div key={i} className={cn("p-[12px] brutalist-border max-w-[80%]", m.role === 'user' ? "ml-auto bg-[#FFFFFF] text-[#000000]" : "mr-auto bg-[#1A1A1A] text-[#00FFFF]")}>
            <p className="text-[14px] font-bold leading-tight">{m.text}</p>
          </div>
        ))}
        {loading && <div className="text-[#00FFFF] animate-pulse font-black">TRANSMITTING...</div>}
      </div>

      <div className="flex gap-[12px]">
        <input 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder={t.chat.placeholder}
          className="flex-1 brutalist-card bg-transparent text-[#FFFFFF] outline-none focus:border-[#00FFFF]"
        />
        <button onClick={handleSend} className="brutalist-button bg-[#FFFFFF] text-[#000000]">
          {t.chat.send}
        </button>
      </div>
    </motion.div>
  );
}

function VoiceInterface({ t, lang, onBack }: any) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'active'>('idle');
  const [isRecording, setIsRecording] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! }), []);

  const startConnection = async () => {
    setStatus('loading');
    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const session = await ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-12-2025",
        config: {
          systemInstruction: getSystemInstruction(lang),
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } } }
        },
        callbacks: {
          onopen: () => {
            setStatus('active');
            startMic();
          },
          onmessage: async (message) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              playAudio(base64Audio);
            }
          },
          onclose: () => setStatus('idle'),
          onerror: (e) => console.error(e)
        }
      });
      sessionRef.current = session;
    } catch (e) {
      console.error(e);
      setStatus('idle');
    }
  };

  const startMic = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioContextRef.current!.createMediaStreamSource(stream);
    const processor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
    
    processor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmData = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
      }
      const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
      sessionRef.current?.sendRealtimeInput({ audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' } });
    };

    source.connect(processor);
    processor.connect(audioContextRef.current!.destination);
    processorRef.current = processor;
    setIsRecording(true);
  };

  const playAudio = async (base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const pcm = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) float32[i] = pcm[i] / 0x7FFF;

    const buffer = audioContextRef.current!.createBuffer(1, float32.length, 16000);
    buffer.getChannelData(0).set(float32);
    const source = audioContextRef.current!.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current!.destination);
    source.start();
  };

  const stopConnection = () => {
    sessionRef.current?.close();
    processorRef.current?.disconnect();
    audioContextRef.current?.close();
    setStatus('idle');
    setIsRecording(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center gap-[46px] py-[69px]">
      <div className="flex items-center gap-[23px] w-full">
        <button onClick={onBack} className="brutalist-button p-[8px]"><X /></button>
        <h2 className="text-[32px] font-black uppercase tracking-tighter">{t.voice.title}</h2>
      </div>

      <div className="relative w-[300px] h-[300px] flex items-center justify-center">
        <motion.div 
          className="absolute inset-0 border-[8px] border-[#FFFFFF]"
          animate={{ 
            scale: status === 'active' ? [1, 1.1, 1] : 1,
            borderColor: status === 'active' ? '#00FFFF' : '#FFFFFF',
            rotate: status === 'loading' ? 360 : 0
          }}
          transition={{ repeat: Infinity, duration: status === 'loading' ? 2 : 1 }}
        />
        <Zap size={120} className={cn(status === 'active' ? "text-[#00FFFF]" : "text-[#FFFFFF]")} />
      </div>

      <div className="text-center space-y-[12px]">
        <p className="text-[24px] font-black uppercase tracking-widest">
          {status === 'idle' ? t.voice.status_idle : status === 'loading' ? t.voice.status_loading : t.voice.status_active}
        </p>
        {status === 'idle' ? (
          <button onClick={startConnection} className="brutalist-button bg-[#FFFFFF] text-[#000000] text-[24px] py-[23px] px-[46px]">
            {t.voice.start}
          </button>
        ) : (
          <button onClick={stopConnection} className="brutalist-button border-[#FF0000] text-[#FF0000] text-[24px] py-[23px] px-[46px]">
            {t.voice.stop}
          </button>
        )}
      </div>
    </motion.div>
  );
}
