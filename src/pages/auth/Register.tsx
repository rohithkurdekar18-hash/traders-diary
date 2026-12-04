import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrendingUp, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuthStore } from '../../store/authStore';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { signUp } = useAuthStore();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    const res = await signUp(email, password, displayName);
    setIsLoading(false);

    if (res.error) {
      setError(res.error);
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-orange-100 relative overflow-hidden px-4 py-8">
      <div className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 bg-sky-300/40 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 w-96 h-96 bg-orange-300/40 rounded-full blur-3xl" />
      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-sky-500 to-orange-500 items-center justify-center shadow-lg shadow-blue-500/20 mb-2">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Join Trader's Diary</h1>
          <p className="text-xs text-slate-600">Institutional-grade trading performance tracking</p>
        </div>

        <div className="p-8 rounded-2xl bg-white/95 border border-slate-200 shadow-xl space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Trader / Display Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400 z-10" />
                <Input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="pl-9"
                  placeholder="e.g. Alex Trader"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400 z-10" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  placeholder="trader@domain.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400 z-10" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9"
                  placeholder="Minimum 8 characters"
                />
              </div>
            </div>

            <Button type="submit" variant="primary" className="w-full font-bold bg-gradient-to-r from-blue-600 to-indigo-600" isLoading={isLoading}>
              Create Trading Account <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 font-bold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-orange-100 px-4 py-8">
      <div className="w-full max-w-md p-8 rounded-2xl bg-white/95 border border-slate-200 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-slate-900">Reset Password</h2>
        {submitted ? (
          <div className="space-y-4">
            <p className="text-xs text-emerald-600 font-medium">
              If an account matches {email}, a recovery link has been dispatched.
            </p>
            <Link to="/login">
              <Button variant="outline" className="w-full text-xs">Return to Sign In</Button>
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-4"
          >
            <p className="text-xs text-slate-500">Enter your registered email address to receive password instructions.</p>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="trader@domain.com"
            />
            <Button type="submit" variant="primary" className="w-full text-xs">Send Reset Link</Button>
            <div className="text-center pt-2">
              <Link to="/login" className="text-xs text-blue-600 font-medium hover:underline">Cancel and back to login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
