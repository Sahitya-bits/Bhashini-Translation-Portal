import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      const dest = location.state?.from || (user.role === 'admin' ? '/admin' : '/');
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-navy-800 flex flex-col">
      <div className="h-1 w-full bg-gradient-to-r from-saffron-500 via-white to-indiagreen-500" />
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex flex-col items-center mb-8">
            <div className="h-12 w-12 rounded-lg bg-white text-navy-800 flex items-center justify-center font-bold text-xl mb-3">
              B
            </div>
            <h1 className="text-white text-lg font-semibold">Bhashini Translation Portal</h1>
            <p className="text-navy-300 text-sm mt-1">Language Expert Review Interface</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-lg shadow-card p-6 sm:p-7 flex flex-col gap-4"
          >
            <div>
              <label className="block text-xs font-semibold tracking-wide text-navy-500 uppercase mb-1">
                Official email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@digitalindia.gov.in"
                className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-wide text-navy-500 uppercase mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-navy-200 rounded-md px-3 py-2 text-sm focus:border-navy-500"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-diffrem-text bg-diffrem-bg rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full bg-navy-700 text-white text-sm font-medium py-2.5 rounded-md hover:bg-navy-800 disabled:opacity-50"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <p className="text-xs text-navy-400 text-center mt-1">
              Access is restricted to official @digitalindia.gov.in accounts, provisioned by an administrator.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
