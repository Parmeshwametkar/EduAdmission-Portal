/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  GraduationCap, Mail, Lock, User, ArrowLeft, 
  Eye, EyeOff, ShieldAlert, Sparkles, CheckCircle2 
} from 'lucide-react';

interface AuthPageProps {
  onAuthSuccess: (user: any, token: string) => void;
  onBackToHome: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export default function AuthPage({ onAuthSuccess, onBackToHome }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [selectedRole, setSelectedRole] = useState<'student' | 'officer' | 'admin'>('student');
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Seed Credentials help
  const handleSeedFill = (role: 'student' | 'officer' | 'admin') => {
    setSelectedRole(role);
    setMode('login');
    if (role === 'admin') {
      setEmail('admin@edu.com');
      setPassword('admin123');
    } else if (role === 'officer') {
      setEmail('officer@edu.com');
      setPassword('officer123');
    } else {
      setEmail('student@edu.com');
      setPassword('student123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (mode === 'forgot') {
      if (!email) {
        setErrorMessage('Please provide your registered email address.');
        return;
      }
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setSuccessMessage('An email containing password reset instructions has been transmitted to your inbox.');
      }, 1000);
      return;
    }

    if (!email || !password || (mode === 'register' && !name)) {
      setErrorMessage('Please fill in all required inputs.');
      return;
    }

    setIsSubmitting(true);

    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body = mode === 'register' 
        ? { name, email, password } 
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Server validation failed.');
      }

      // If logging in as an admin or officer and user has client role set to student, or vice-versa
      if (mode === 'login' && data.user.role !== selectedRole) {
        throw new Error(`Profile exists but is registered under the role "${data.user.role}". Please toggle the matching role tab.`);
      }

      setSuccessMessage(mode === 'register' ? 'Registration completed! Directing to application workspace.' : 'Login verified!');
      setTimeout(() => {
        onAuthSuccess(data.user, data.token);
      }, 1000);

    } catch (err: any) {
      setErrorMessage(err.message || 'Network error occurred. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row relative">
      
      {/* Visual branding banner on the left */}
      <div className="md:w-5/12 bg-indigo-900 text-white p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
        {/* Abstract shapes */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-700 via-indigo-950 to-black opacity-40" />
        
        <div className="relative space-y-4">
          <button 
            onClick={onBackToHome}
            className="flex items-center space-x-2 text-indigo-200 hover:text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Website Home</span>
          </button>

          <div className="pt-10 flex items-center space-x-3">
            <div className="p-3 bg-indigo-600/50 backdrop-blur-md rounded-2xl text-white border border-white/10">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight block">EduAdmission</span>
              <span className="text-xs text-indigo-300 block font-bold tracking-widest leading-none">EVEREST PORTAL</span>
            </div>
          </div>
        </div>

        <div className="relative space-y-6 pt-12 md:pt-0">
          <span className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 text-indigo-200 text-xs font-semibold rounded-full uppercase tracking-wider border border-white/5">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Digital Admission Hub</span>
          </span>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
            Seamlessly secure your university credentials.
          </h2>
          <p className="text-indigo-200 text-xs leading-relaxed max-w-sm">
            Access secure application trackers, print-friendly admission letters, digital fee checkout, and smart counselor advising services.
          </p>
        </div>

        <div className="relative pt-8 border-t border-white/10 text-xs text-indigo-300">
          <p>© 2026 Everest College Registrar Board. All systems active.</p>
        </div>
      </div>

      {/* Auth Box form on the right */}
      <div className="flex-1 bg-white flex items-center justify-center p-6 md:p-16">
        <div className="w-full max-w-md space-y-8">
          
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
              {mode === 'login' ? 'Sign in to Everest' : mode === 'register' ? 'Register Student Profile' : 'Recover Account'}
            </h1>
            <p className="text-gray-500 text-xs leading-relaxed">
              {mode === 'login' 
                ? 'Access your student apply tracker, document evaluations or management terminal.' 
                : mode === 'register' 
                  ? 'Sign up to start your 3-step digital college application.'
                  : 'Submit your email and we will generate recovery guidelines.'}
            </p>
          </div>

          {/* Quick Sandbox Credentials Helper */}
          {mode === 'login' && (
            <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl space-y-2.5">
              <span className="text-[9px] uppercase font-bold text-indigo-500 tracking-wider block">Enterprise Account Sandbox Shortcuts</span>
              <div className="flex flex-wrap gap-1.5">
                <button 
                  onClick={() => handleSeedFill('student')}
                  className="bg-white border border-gray-250 hover:bg-indigo-50 hover:border-indigo-300 text-gray-700 hover:text-indigo-700 text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition-all cursor-pointer"
                >
                  Student Profile (Alex)
                </button>
                <button 
                  onClick={() => handleSeedFill('officer')}
                  className="bg-white border border-gray-250 hover:bg-indigo-50 hover:border-indigo-300 text-gray-700 hover:text-indigo-700 text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition-all cursor-pointer"
                >
                  Officer (Carter)
                </button>
                <button 
                  onClick={() => handleSeedFill('admin')}
                  className="bg-white border border-gray-250 hover:bg-indigo-50 hover:border-indigo-300 text-gray-700 hover:text-indigo-700 text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition-all cursor-pointer"
                >
                  Admin DB (Sarah)
                </button>
              </div>
            </div>
          )}

          {/* Role selector Tabs (Only for Login) */}
          {mode === 'login' && (
            <div className="bg-gray-100 p-1.5 rounded-xl grid grid-cols-3 gap-1">
              {(['student', 'officer', 'admin'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`py-2 px-2.5 text-center text-xs font-bold rounded-lg transition-all uppercase tracking-wider cursor-pointer ${
                    selectedRole === role 
                      ? 'bg-indigo-600 text-white shadow-xs' 
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}

          {/* Alert messages */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2.5 text-rose-800 text-xs">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2.5 text-emerald-800 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Form container */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block">Full Name</label>
                <div className="relative flex items-center bg-gray-50 border border-gray-250 rounded-lg focus-within:border-indigo-500">
                  <User className="w-4 h-4 text-gray-400 absolute left-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full bg-transparent border-none p-3.5 pl-10 text-xs text-gray-800 outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block">Email Address</label>
              <div className="relative flex items-center bg-gray-50 border border-gray-250 rounded-lg focus-within:border-indigo-500">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@edu.com"
                  className="w-full bg-transparent border-none p-3.5 pl-10 text-xs text-gray-800 outline-none placeholder:text-gray-400"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[10px] text-indigo-600 hover:underline font-semibold cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center bg-gray-50 border border-gray-250 rounded-lg focus-within:border-indigo-500">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent border-none p-3.5 pl-10 pr-10 text-xs text-gray-800 outline-none placeholder:text-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white disabled:text-gray-400 font-bold text-xs rounded-lg shadow-md transition-colors cursor-pointer uppercase tracking-wider"
            >
              {isSubmitting 
                ? 'Processing secure session...' 
                : mode === 'login' 
                  ? 'Access Portal' 
                  : mode === 'register' 
                    ? 'Submit Registration' 
                    : 'Send Guidelines'}
            </button>
          </form>

          {/* Form Footer Links */}
          <div className="text-center text-xs text-gray-500 pt-4 border-t border-gray-100">
            {mode === 'login' ? (
              <p>
                First time registering?{' '}
                <button
                  onClick={() => {
                    setMode('register');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className="text-indigo-600 hover:underline font-bold cursor-pointer"
                >
                  Create Student Account
                </button>
              </p>
            ) : mode === 'register' ? (
              <p>
                Already have a credentials file?{' '}
                <button
                  onClick={() => {
                    setMode('login');
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className="text-indigo-600 hover:underline font-bold cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            ) : (
              <button
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="text-indigo-600 hover:underline font-bold cursor-pointer flex items-center space-x-1 mx-auto"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Login Dashboard</span>
              </button>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
