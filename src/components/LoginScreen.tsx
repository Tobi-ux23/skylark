import React, { useState, useEffect } from 'react';
import SkylarkLogo from './SkylarkLogo';
import { 
  ShoppingBag, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { UserProfile } from '../types';
import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const NORMAL_SELLER_PFP = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%23c5c9ce'/><circle cx='100' cy='82' r='42' fill='%23ffffff'/><path d='M 25 180 C 25 135 55 120 100 120 C 145 120 175 135 175 180 Z' fill='%23ffffff'/></svg>";

interface LoginScreenProps {
  isDarkMode: boolean;
  onLogin: (user: UserProfile) => void;
}

const getFriendlyErrorMessage = (err: any): string => {
  if (!err) return "An unexpected error occurred. Please try again.";
  
  let code = err.code;
  const message = err.message || String(err);
  
  if (!code && message) {
    const codeMatch = message.match(/\((auth\/[a-z-]+)\)/i);
    if (codeMatch) {
      code = codeMatch[1];
    }
  }

  if (code) {
    const cleanCode = code.toLowerCase().trim();
    if (cleanCode === 'auth/operation-not-allowed') {
      return "This authentication provider is not enabled in your Firebase console. Please enable Email/Password or Google Authentication in your Firebase Console.";
    }
    if (cleanCode === 'auth/unauthorized-domain') {
      return "This domain is not authorized in your Firebase console. Please add your domain to the Authorized Domains list under Firebase Authentication -> Settings.";
    }
    if (cleanCode === 'auth/user-not-found' || cleanCode === 'auth/invalid-credential' || cleanCode === 'auth/invalid-login-credentials') {
      return "Incorrect login details or user account not found. If you are new, click 'Sign Up' below to register!";
    }
    if (cleanCode === 'auth/wrong-password') {
      return "Incorrect password. Please verify your details and try again.";
    }
    if (cleanCode === 'auth/email-already-in-use') {
      return "This email address is already registered. Try logging in instead!";
    }
    if (cleanCode === 'auth/invalid-email') {
      return "Please enter a valid email address.";
    }
    if (cleanCode === 'auth/weak-password') {
      return "Password is too weak. It must be at least 6 characters.";
    }
    if (cleanCode === 'auth/popup-blocked') {
      return "The Google login popup was blocked. Please allow popups or open this app in a new tab to sign in.";
    }
    if (cleanCode === 'auth/network-request-failed') {
      return "Network connection failed. Please check your internet connection.";
    }
  }

  let cleaned = message
    .replace(/firebase:/gi, "")
    .replace(/error\s*\((auth\/[a-z-]+)\)/gi, "")
    .replace(/\(auth\/[a-z-]+\)/gi, "")
    .replace(/firebase/gi, 'Secure System')
    .replace(/auth\//gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned === '.' || cleaned === 'error') {
    return message;
  }
  return cleaned;
};

export default function LoginScreen({ isDarkMode, onLogin }: LoginScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  
  // Real-time input states
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status/Feedback states
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [systemLog, setSystemLogState] = useState<string | null>(null);
  const setSystemLog = (msg: string | null) => {
    setSystemLogState(msg);
    if (msg) {
      console.log(`[Secure System Event]: ${msg}`);
    }
  };

  // Google Sign-In Method
  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccessMessage(null);
    setLoading(true);
    setSystemLog('⚡ Opening Google Sign-In popup...');

    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const fbUser = result.user;

      setSystemLog(`✓ Authenticated via Google Account: ${fbUser.email}.`);

      // Sync user profile with Firestore
      const userDocRef = doc(db, 'users', fbUser.uid);
      const userDoc = await getDoc(userDocRef);

      let profile: UserProfile;
      const emailTrimmed = (fbUser.email || '').toLowerCase();

      if (userDoc.exists()) {
        profile = userDoc.data() as UserProfile;
        setSystemLog(`✓ Loaded secure profile for: ${profile.displayName} [${profile.role}]`);
      } else {
        const assignedRole: 'customer' | 'seller' | 'admin' = 'customer';

        profile = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          role: assignedRole,
          displayName: fbUser.displayName || 'Explorer Guest',
          photoUrl: fbUser.photoURL || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          shippingAddress: {
            name: fbUser.displayName || 'Explorer Guest',
            address: 'Jl. Senopati No. 45, Kebayoran Baru',
            city: 'Jakarta Selatan',
            zipCode: '12190',
            phone: fbUser.phoneNumber || '+62 812-3456-7890'
          }
        };
        await setDoc(userDocRef, profile);
        setSystemLog('✓ Secure profile configured in database for new Google account.');
      }

      onLogin(profile);
    } catch (err: any) {
      console.error(err);
      const friendlyMessage = getFriendlyErrorMessage(err);
      setError(friendlyMessage);
      setSystemLog(`❌ Google Auth error: ${friendlyMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Reset Handler
  const handleForgotPassword = async () => {
    setError(null);
    setSuccessMessage(null);
    
    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      setError("Please enter your email address in the field above first, then click Forgot Password.");
      return;
    }

    setLoading(true);
    setSystemLog(`⚡ Requesting secure password reset for ${emailTrimmed}...`);

    try {
      await sendPasswordResetEmail(auth, emailTrimmed);
      setSuccessMessage("Password reset email sent! Please check your spam/inbox folders.");
      setSystemLog(`✓ Password reset email dispatched to ${emailTrimmed}.`);
    } catch (err: any) {
      console.error(err);
      const friendlyMessage = getFriendlyErrorMessage(err);
      setError(friendlyMessage);
      setSystemLog(`❌ Password reset failed: ${friendlyMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Email Submit (Login or Sign Up)
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLoading(true);

    if (!email) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    const emailTrimmed = email.trim().toLowerCase();
    const displayName = name.trim() || (isSignUp ? 'Aesthetic Explorer' : 'Alina Putri');

    try {
      if (isSignUp) {
        setSystemLog(`⚡ Direct Sign-Up: Creating user credentials for ${emailTrimmed}...`);
        const userCredential = await createUserWithEmailAndPassword(auth, emailTrimmed, password);
        const fbUser = userCredential.user;

        setSystemLog(`✓ Credentials built. Synchronizing user profile with Database...`);

        const assignedRole: 'customer' | 'seller' | 'admin' = 'customer';

        const profile: UserProfile = {
          uid: fbUser.uid,
          email: emailTrimmed,
          role: assignedRole,
          displayName,
          photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
          shippingAddress: {
            name: displayName,
            address: 'Jl. Senopati No. 45, Kebayoran Baru',
            city: 'Jakarta Selatan',
            zipCode: '12190',
            phone: '+62 812-3456-7890'
          }
        };

        try {
          const cleanedProfile = JSON.parse(JSON.stringify(profile));
          await setDoc(doc(db, 'users', fbUser.uid), cleanedProfile);
          setSystemLog(`✓ Profile sync completed successfully. Logging in...`);
        } catch (dbErr: any) {
          console.warn("Firestore save failed during signup:", dbErr);
          setSystemLog(`⚠️ Local session loaded: Signed up with temporary profile state.`);
        }
        onLogin(profile);
      } else {
        setSystemLog(`⚡ Signing in credentials: ${emailTrimmed}...`);
        const userCredential = await signInWithEmailAndPassword(auth, emailTrimmed, password);
        const fbUser = userCredential.user;

        setSystemLog(`✓ Credentials decrypted. Fetching active user profile...`);
        let profile: UserProfile;

        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            profile = userDoc.data() as UserProfile;
            setSystemLog(`✓ Secure database profile loaded for: [${profile.role}].`);
          } else {
            const assignedRole: 'customer' | 'seller' | 'admin' = 'customer';
            profile = {
              uid: fbUser.uid,
              email: emailTrimmed,
              role: assignedRole,
              displayName: fbUser.displayName || emailTrimmed.split('@')[0],
              photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
            };
            try {
              await setDoc(userDocRef, profile);
              setSystemLog(`✓ Generated missing database metadata records.`);
            } catch (dbErr: any) {
              console.warn("Firestore save failed during sign-in fallback:", dbErr);
            }
          }
        } catch (dbErr: any) {
          console.warn("Firestore fetch failed during sign-in:", dbErr);
          setSystemLog(`⚠️ Firestore unavailable: logged in with local configuration.`);
          profile = {
            uid: fbUser.uid,
            email: emailTrimmed,
            role: 'customer',
            displayName: fbUser.displayName || emailTrimmed.split('@')[0],
            photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
          };
        }

        onLogin(profile);
      }
    } catch (err: any) {
      console.error(err);
      const friendlyMessage = getFriendlyErrorMessage(err);
      setError(friendlyMessage);
      setSystemLog(`❌ Auth error: ${friendlyMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      id="login-container" 
      className="min-h-screen flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=1600&auto=format&fit=crop&q=80')] bg-cover bg-center px-4 py-12 relative overflow-y-auto"
    >
      {/* Soft overlay to blend background image perfectly */}
      <div className="absolute inset-0 bg-sky-200/20 backdrop-brightness-[1.02] pointer-events-none" />

      <div className="w-full max-w-[28rem] bg-white/95 backdrop-blur-md rounded-[2.5rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.18)] p-10 relative z-10 transition-all duration-300">
        
        {/* Boutique Styled Logo Container */}
        <div className="flex flex-col items-center text-center mb-7 select-none">
          <SkylarkLogo className="w-16 h-16 mb-4 shadow-md" />
          <h2 className="font-sans font-extrabold text-3xl text-blue-600 tracking-tight">Skylark</h2>
          <p className="text-[10px] font-bold text-stone-400 mt-1.5 tracking-wider uppercase">
            High-Aesthetic Boutique Curation & Craft
          </p>
        </div>

        {/* Real-time Event Diagnostic Log Bar */}
        {systemLog && (
          <div className="mb-4 p-3 bg-stone-900 border border-stone-800 rounded-2xl text-[9px] font-mono text-stone-300 select-none">
            <div className="flex items-center justify-between text-stone-400 font-extrabold border-b border-stone-800 pb-1.5 mb-1.5">
              <span>SECURITY HANDSHAKE</span>
              <span className="text-[8px] px-1 bg-blue-500/10 text-blue-400 rounded">REAL AUTH</span>
            </div>
            <p className="leading-relaxed">{systemLog}</p>
          </div>
        )}

        {/* Feedback Messages */}
        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-xs font-medium animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl flex items-start gap-2.5 text-xs font-medium animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span className="leading-relaxed">{successMessage}</span>
          </div>
        )}

        {/* Integrated Real-Auth Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          
          {/* Full Name input for Register Pathway */}
          {isSignUp && (
            <div className="animate-in slide-in-from-top-2 duration-200">
              <div className="relative bg-stone-100/70 border border-stone-200/30 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 focus-within:bg-white rounded-full transition-all px-4 py-3.5 flex items-center gap-3">
                <User className="w-4 h-4 text-stone-400 shrink-0" />
                <input
                  type="text"
                  required={isSignUp}
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent text-stone-900 placeholder-stone-400 text-sm font-medium focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Email input field */}
          <div className="relative bg-stone-100/70 border border-stone-200/30 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 focus-within:bg-white rounded-full transition-all px-4 py-3.5 flex items-center gap-3">
            <Mail className="w-4 h-4 text-stone-400 shrink-0" />
            <input
              type="email"
              required
              placeholder="Username / Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent text-stone-900 placeholder-stone-400 text-sm font-medium focus:outline-none"
            />
          </div>

          {/* Password Input field */}
          <div>
            <div className="relative bg-stone-100/70 border border-stone-200/30 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/15 focus-within:bg-white rounded-full transition-all px-4 py-3.5 flex items-center gap-3">
              <Lock className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-stone-900 placeholder-stone-400 text-sm font-medium focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-stone-400 hover:text-stone-700 transition-colors shrink-0"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Forgot Password Link underneath */}
            {!isSignUp && (
              <div className="flex justify-end mt-2 px-3">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs font-bold text-stone-500 hover:text-stone-800 transition-colors cursor-pointer select-none"
                >
                  Forgot Password?
                </button>
              </div>
            )}
          </div>

          {/* Action Button: Get Started / Sign In */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#1a1921] hover:bg-[#2b2a35] text-white text-sm font-bold rounded-full shadow-lg active:scale-[0.98] transition-all cursor-pointer select-none flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>{isSignUp ? 'Get Started' : 'Get Started'}</span>
            )}
          </button>
        </form>

        {/* Divider section */}
        <div className="relative my-7 select-none">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-stone-100" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white/95 px-3.5 text-[9px] font-extrabold text-stone-400 tracking-wider">
              {isSignUp ? 'Or Sign Up With' : 'Or Sign In With'}
            </span>
          </div>
        </div>

        {/* Google SSO Center Button */}
        <div className="flex justify-center select-none">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            title="Sign in with Google"
            className="w-14 h-14 bg-white hover:bg-stone-50 border border-stone-200/60 rounded-2xl shadow-xs hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
          >
            <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          </button>
        </div>

        {/* Toggle between login / sign up links */}
        <div className="mt-7 text-center select-none border-t border-stone-100 pt-5">
          <p className="text-xs text-stone-500 font-medium">
            {isSignUp ? "Already have an account? " : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError(null);
                setSuccessMessage(null);
              }}
              className="font-bold text-blue-600 hover:text-blue-700 transition-colors hover:underline cursor-pointer"
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
