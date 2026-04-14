import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { usePOS } from '@/context/POSContext';

export default function AuthScreen() {
  const { login } = usePOS();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passFocused, setPassFocused] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('Email tidak boleh kosong'); return; }
    if (password.length < 6) { setError('Password minimal 6 karakter'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const success = await login(email, password);
    if (!success) {
      setError('Email atau password salah');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ backgroundColor: '#0F1117' }}>
      {/* Background radial glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #F5A623 0%, transparent 70%)' }} />
        <div className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #00C9A7 0%, transparent 70%)' }} />
        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative w-full max-w-md mx-4"
      >
        {/* Logo / Brand */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ backgroundColor: '#F5A623', boxShadow: '0 0 30px rgba(245,166,35,0.4)' }}
          >
            <Zap className="w-8 h-8" style={{ color: '#0F1117' }} />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
            KasirKu
          </h1>
          <p className="text-sm mt-1" style={{ color: '#6B7280' }}>
            Point of Sale untuk bisnis Anda
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            backgroundColor: '#1A1D27',
            border: '1px solid #2A2D3E',
            boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
          }}
        >
          <h2 className="text-xl font-semibold mb-6" style={{ fontFamily: 'Syne, sans-serif', color: '#E8EAF0' }}>
            Selamat datang kembali
          </h2>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div className="relative">
              <label
                className="absolute left-4 transition-all duration-200 pointer-events-none"
                style={{
                  top: emailFocused || email ? '8px' : '50%',
                  transform: emailFocused || email ? 'translateY(0) scale(0.75)' : 'translateY(-50%)',
                  transformOrigin: 'left',
                  color: emailFocused ? '#F5A623' : '#6B7280',
                  fontSize: emailFocused || email ? '10px' : '14px',
                }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
                className="w-full pt-6 pb-2 px-4 rounded-xl outline-none transition-all duration-200"
                style={{
                  backgroundColor: '#0F1117',
                  border: `1px solid ${emailFocused ? '#F5A623' : '#2A2D3E'}`,
                  color: '#E8EAF0',
                  fontSize: '14px',
                  boxShadow: emailFocused ? '0 0 0 3px rgba(245,166,35,0.12)' : 'none',
                }}
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <label
                className="absolute left-4 transition-all duration-200 pointer-events-none"
                style={{
                  top: passFocused || password ? '8px' : '50%',
                  transform: passFocused || password ? 'translateY(0) scale(0.75)' : 'translateY(-50%)',
                  transformOrigin: 'left',
                  color: passFocused ? '#F5A623' : '#6B7280',
                  fontSize: passFocused || password ? '10px' : '14px',
                }}
              >
                Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
                className="w-full pt-6 pb-2 px-4 pr-12 rounded-xl outline-none transition-all duration-200"
                style={{
                  backgroundColor: '#0F1117',
                  border: `1px solid ${passFocused ? '#F5A623' : '#2A2D3E'}`,
                  color: '#E8EAF0',
                  fontSize: '14px',
                  boxShadow: passFocused ? '0 0 0 3px rgba(245,166,35,0.12)' : 'none',
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: '#6B7280' }}
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-sm px-4 py-3 rounded-lg"
                style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444' }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-sm tracking-wide transition-all duration-200 relative overflow-hidden"
              style={{
                backgroundColor: '#F5A623',
                color: '#0F1117',
                opacity: loading ? 0.8 : 1,
                boxShadow: '0 4px 20px rgba(245,166,35,0.3)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Masuk...
                </span>
              ) : (
                'Masuk'
              )}
            </motion.button>
          </form>

          {/* Demo hint */}
          <p className="text-center text-xs mt-5" style={{ color: '#6B7280' }}>
            Demo: gunakan email apapun + password 6+ karakter
          </p>
        </div>
      </motion.div>
    </div>
  );
}
