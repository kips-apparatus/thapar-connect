// src/components/OnboardingPage.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Mail, User, BookOpen, ChevronRight, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { TIET_BRANCHES } from '../data/mockData';
import type { Year } from '../types';

const YEARS: Year[] = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'PG'];

const parseThaparEmail = (email: string) => {
  const username = email.split('@')[0].toLowerCase();
  
  // Format 1: e.g. ksingh_cse22 or asharma_coe23
  const nameBranchYearRegex = /^([a-z]+)_([a-z]+)(\d{2})$/;
  const match = username.match(nameBranchYearRegex);

  let name = '';
  let branch = '';
  let year: Year | '' = '';

  const calculateYear = (entryYear: number): Year => {
    // Current year is 2026
    const diff = 2026 - (2000 + entryYear);
    if (diff === 1) return '1st Year';
    if (diff === 2) return '2nd Year';
    if (diff === 3) return '3rd Year';
    if (diff === 4) return '4th Year';
    return 'PG';
  };

  if (match) {
    const rawName = match[1];
    const rawBranch = match[2].toUpperCase();
    const rawYear = parseInt(match[3], 10);

    name = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    
    const branchMap: Record<string, string> = {
      CSE: 'Computer Science & Engineering (CSE)',
      COE: 'Computer Engineering (COE)',
      ECE: 'Electronics & Communication Engineering (ECE)',
      ELE: 'Electrical Engineering (ELE)',
      ME: 'Mechanical Engineering (ME)',
      CE: 'Civil Engineering (CE)',
      CHE: 'Chemical Engineering (CHE)',
      BT: 'Biotechnology (BT)',
    };
    branch = branchMap[rawBranch] || '';
    year = calculateYear(rawYear);
  } else {
    // Format 2: Roll number e.g. 102203123 or similar (9 digits)
    const rollRegex = /^\d{9}$/;
    if (rollRegex.test(username)) {
      const entryYear = parseInt(username.substring(2, 4), 10);
      year = calculateYear(entryYear);
    }
  }

  return { name, branch, year };
};

export default function OnboardingPage() {
  const { setUser, activeSessions, setAddingAccount, isDark } = useStore();
  
  const [step, setStep] = useState<'welcome' | 'email' | 'details' | 'ready'>('welcome');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [year, setYear] = useState<Year | ''>('');
  const [branch, setBranch] = useState('');
  
  const [emailError, setEmailError] = useState('');
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSubmit = async () => {
    setEmailError('');
    setApiError('');
    
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail.endsWith('@thapar.edu')) {
      setEmailError('Invalid email domain. You must use a valid @thapar.edu address.');
      return;
    }

    setLoading(true);
    try {
      // Check if user exists by calling onboard with just email
      const res = await fetch('/api/auth/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      if (res.ok) {
        // User already exists, log them in immediately!
        const existingUser = await res.json();
        await setUser({ email: trimmedEmail, name: existingUser.name, year: existingUser.year, branch: existingUser.branch });
        setStep('ready');
      } else {
        // New user: Parse email username to auto-fill details, then move to details entry
        const parsed = parseThaparEmail(trimmedEmail);
        setName(parsed.name);
        setYear(parsed.year);
        setBranch(parsed.branch);
        setStep('details');
      }
    } catch (err) {
      console.error(err);
      setApiError('Unable to contact authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async () => {
    if (!name || !year || !branch) return;
    setLoading(true);
    try {
      await setUser({
        email: email.trim().toLowerCase(),
        name,
        year: year as Year,
        branch,
      });
      setStep('ready');
    } catch (err: any) {
      setApiError(err.message || 'Failed to complete profile registration.');
    } finally {
      setLoading(false);
    }
  };

  const hasBackSession = activeSessions.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Massive blurred red 'ti' logo background watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden opacity-[0.06] dark:opacity-[0.10]">
        <svg viewBox="0 0 100 100" fill="none" className="w-[110vw] h-[110vh] max-w-[800px] max-h-[800px]" xmlns="http://www.w3.org/2000/svg">
          <path d="M 40 22 L 40 62 C 40 70, 44 74, 52 74 C 55 74, 57 73, 59 71" 
            stroke="var(--accent-primary)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 24 43 L 52 43" 
            stroke="var(--accent-primary)" strokeWidth="10" strokeLinecap="round" />
          <path d="M 68 43 L 68 74" 
            stroke="var(--accent-primary)" strokeWidth="10" strokeLinecap="round" />
          <circle cx="68" cy="23" r="6" fill="var(--accent-primary)" />
        </svg>
      </div>

      {/* Floating background glowing spheres */}
      <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full opacity-20 blur-[100px]"
        style={{ background: 'var(--accent-primary)' }} />
      <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full opacity-15 blur-[100px]"
        style={{ background: 'var(--accent-primary)' }} />

      <div className="w-full max-w-md relative z-10">
        
        {/* Cancel link when adding extra account */}
        {hasBackSession && step !== 'ready' && (
          <button
            onClick={() => setAddingAccount(false)}
            className="absolute -top-12 left-0 flex items-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-lg transition-colors border"
            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)', background: 'var(--bg-secondary)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </button>
        )}

        {/* Logo header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-3 mb-2">
            {/* Thapar University Crest SVG */}
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white shadow-lg border p-1"
              style={{ borderColor: 'var(--border-strong)' }}>
              <svg viewBox="0 0 100 100" fill="none" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  {/* 3D red gradient to match the official logo */}
                  <linearGradient id="tiRedGradOnboard" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#E52D27" />
                    <stop offset="45%" stopColor="#B31217" />
                    <stop offset="100%" stopColor="#6E0B0E" />
                  </linearGradient>
                  {/* Subtle shadow to give it that 3D lift */}
                  <filter id="tiShadowOnboard" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="1" dy="2" stdDeviation="1" floodColor="#000" floodOpacity="0.15" />
                  </filter>
                </defs>
                <g filter="url(#tiShadowOnboard)">
                  {/* Stylized 't' */}
                  <path d="M 40 22 L 40 62 C 40 70, 44 74, 52 74 C 55 74, 57 73, 59 71" 
                    stroke="url(#tiRedGradOnboard)" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  <path d="M 24 43 L 52 43" 
                    stroke="url(#tiRedGradOnboard)" strokeWidth="15" strokeLinecap="round" fill="none" />
                  
                  {/* Stylized 'i' */}
                  <path d="M 68 43 L 68 74" 
                    stroke="url(#tiRedGradOnboard)" strokeWidth="15" strokeLinecap="round" fill="none" />
                  <circle cx="68" cy="23" r="8.5" fill="url(#tiRedGradOnboard)" />
                </g>
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
                ThaparConnect
              </h1>
              <p className="text-[10px] font-bold tracking-widest uppercase" style={{ color: 'var(--accent-primary)' }}>
                TIET PATIALA
              </p>
            </div>
          </div>
        </motion.div>

        {/* Card Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            className="p-8 shadow-2xl relative rounded-2xl"
            style={{
              background: isDark ? 'rgba(23, 25, 25, 0.70)' : 'rgba(255, 255, 255, 0.75)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(255, 255, 255, 0.45)',
            }}
            initial={{ opacity: 0, x: 30, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.98 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {/* WELCOME STEP */}
            {step === 'welcome' && (
              <div className="text-center">
                <div className="text-6xl mb-6 animate-float">🎓</div>
                <h2 className="text-2xl font-bold mb-3" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
                  Institutional Gateway
                </h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                  A secure resources and connections dashboard for the Thapar community. Click below to register or log into your account.
                </p>
                
                <button
                  onClick={() => setStep('email')}
                  className="btn-primary w-full justify-center text-base py-3 mb-4"
                >
                  Sign In with Thapar Email <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Restricted exclusively to active `@thapar.edu` domains.
                </p>
              </div>
            )}

            {/* EMAIL STEP */}
            {step === 'email' && (
              <div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                  style={{ background: 'var(--accent-light)' }}>
                  <Mail className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Enter Thapar Email
                </h2>
                <p className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
                  Use your official email (e.g., `ksharma_cse22@thapar.edu` or roll number mail).
                </p>

                <div className="space-y-4 mb-6">
                  <div>
                    <input
                      type="email"
                      className="input-field font-medium"
                      placeholder="username@thapar.edu"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEmailError('');
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && email.trim() && !loading && handleEmailSubmit()}
                      disabled={loading}
                      autoFocus
                    />
                    {emailError && (
                      <p className="text-xs mt-1.5 text-red-500 font-semibold">{emailError}</p>
                    )}
                    {apiError && (
                      <p className="text-xs mt-1.5 text-red-500 font-semibold">{apiError}</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep('welcome')}
                    className="btn-secondary flex-1 justify-center"
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleEmailSubmit}
                    disabled={!email.trim() || loading}
                    className="btn-primary flex-1 justify-center disabled:opacity-50"
                  >
                    {loading ? 'Connecting...' : 'Next'}
                    {!loading && <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* DETAILS STEP (NEW USER PROFILE CONFIGURATION) */}
            {step === 'details' && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                    Auto-Fill Profile
                  </span>
                </div>
                
                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
                  Verify Your Details
                </h2>
                <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>
                  We parsed these details from your email. Please review or adjust them before saving.
                </p>

                <div className="space-y-4 mb-6">
                  {/* Name */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                      <input
                        className="input-field pl-10"
                        placeholder="e.g. Kanaldeep Singh"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Year */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      Current Batch Year
                    </label>
                    <div className="grid grid-cols-5 gap-1">
                      {YEARS.map((y) => (
                        <button
                          key={y}
                          onClick={() => setYear(y)}
                          className="py-2.5 rounded-lg text-xs font-semibold border transition-all"
                          style={{
                            borderColor: year === y ? 'var(--accent-primary)' : 'var(--border)',
                            background: year === y ? 'var(--accent-light)' : 'var(--bg-secondary)',
                            color: year === y ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          }}
                          disabled={loading}
                        >
                          {y.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Branch select */}
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5" style={{ color: 'var(--text-muted)' }}>
                      Degree Major / Branch
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                      <select
                        className="input-field pl-10 pr-8 appearance-none cursor-pointer"
                        value={branch}
                        onChange={(e) => setBranch(e.target.value)}
                        disabled={loading}
                      >
                        <option value="" disabled>Select your branch...</option>
                        {TIET_BRANCHES.map((b) => (
                          <option key={b} value={b}>{b.split(' (')[0]}</option>
                        ))}
                      </select>
                      <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 rotate-90 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
                    </div>
                  </div>
                </div>

                {apiError && (
                  <p className="text-xs text-red-500 font-semibold mb-4">{apiError}</p>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep('email')}
                    className="btn-secondary flex-1 justify-center"
                    disabled={loading}
                  >
                    Back
                  </button>
                  <button
                    onClick={handleFinish}
                    disabled={!name || !year || !branch || loading}
                    className="btn-primary flex-1 justify-center disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Register'}
                    {!loading && <Sparkles className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* READY STEP */}
            {step === 'ready' && (
              <div className="text-center">
                <div className="text-6xl mb-5">🚀</div>
                <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)', fontFamily: "'Playfair Display', serif" }}>
                  All set!
                </h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
                  Your profile has been created successfully. Welcome back to the campus network!
                </p>
                
                <motion.button
                  onClick={() => {
                    // Triggers entry to main app
                    setAddingAccount(false);
                  }}
                  className="btn-primary w-full justify-center text-base py-3"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Sparkles className="w-5 h-5" />
                  Enter ThaparConnect
                </motion.button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="text-center text-[10px] mt-6" style={{ color: 'var(--text-muted)' }}>
          Thapar Institute of Engineering & Technology, Patiala
        </p>
      </div>
    </div>
  );
}
