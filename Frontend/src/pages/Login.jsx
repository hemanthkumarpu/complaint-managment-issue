import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, ShieldCheck, AlertCircle } from 'lucide-react';
import Input from '../components/Input';
import Button from '../components/Button';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      // Success redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (userEmail) => {
    setEmail(userEmail);
    setPassword('password123');
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="text-center sm:text-left">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center justify-center sm:justify-start gap-2">
          <LogIn className="w-6 h-6 text-primary-600" />
          Account Sign In
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Enter your registered details to access the Support Portal.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-800 text-xs font-semibold flex items-center gap-2 animate-shake">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          placeholder="yourname@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={Lock}
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={loading}
          icon={LogIn}
        >
          Sign In
        </Button>
      </form>

      <div className="text-center text-xs text-slate-500 mt-4">
        Don't have an account?{' '}
        <Link to="/register" className="font-bold text-primary-600 hover:text-primary-800 hover:underline">
          Register here
        </Link>
      </div>

      {/* Sandbox Autofill helper */}
      <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/50 space-y-3">
        <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-indigo-800">
          <ShieldCheck className="w-4 h-4" />
          <span>Sandbox Demo Credentials</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px] sm:text-xs">
          <button
            onClick={() => autofill('student@college.edu')}
            className="p-2 bg-white hover:bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700 text-left font-semibold cursor-pointer"
          >
            <span className="block text-slate-700 font-bold">Alex Student</span>
            <span className="block text-[10px] text-slate-400 font-medium">Role: citizen/user</span>
          </button>
          <button
            onClick={() => autofill('staff@college.edu')}
            className="p-2 bg-white hover:bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-700 text-left font-semibold cursor-pointer"
          >
            <span className="block text-slate-700 font-bold">Officer Davis</span>
            <span className="block text-[10px] text-slate-400 font-medium">Role: resolver/staff</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
