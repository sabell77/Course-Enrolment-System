import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { LogIn, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage({ onLoginSuccess }) {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', formData);
      const { token, role, email } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('email', email);

      onLoginSuccess({ token, role, email });

      // Navigate based on user role
      if (role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/courses');
      }
    } catch (err) {
      // Handle Network Error (Backend is down or unreachable)
      if (!err.response) {
        setError('Unable to connect to server. Please check your network or backend service.');
        return;
      }

      // Handle specific HTTP Status Codes
      switch (err.response.status) {
        case 400:
          setError('Invalid request format. Please check your email and password format.');
          break;
        case 401:
          setError('Invalid email or password.');
          break;
        case 403:
          setError('Account access forbidden or disabled.');
          break;
        case 404:
          setError('Authentication endpoint not found. Please contact support.');
          break;
        case 429:
          setError('Too many failed attempts. Please wait a few minutes and try again.');
          break;
        case 500:
          setError('Server error occurred. Please try again later.');
          break;
        case 503:
          setError('Authentication service is down for maintenance.');
          break;
        default:
          setError(err.response.data?.message || err.response.data?.error || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="bg-blue-600 p-8 text-center text-white">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            <LogIn size={24} /> Welcome 
          </h2>
          <p className="text-blue-100 text-sm mt-1">Course Enrolment Management System</p>
        </div>

        {/* Form Body */}
        <div className="p-8 space-y-6">
          
          {/* Error State Banner */}
          {error && (
            <div className="flex items-center gap-2 bg-red-50 text-red-600 p-4 rounded-xl text-sm border border-red-200 font-medium">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
              <Mail className="absolute left-3.5 top-[39px] text-slate-400" size={18} />
              <input
                type="email"
                required
                placeholder="user@example.com"
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="relative">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
              <Lock className="absolute left-3.5 top-[39px] text-slate-400" size={18} />
              <input
                type="password"
                required
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            {/* Button with Loading State */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl font-semibold text-sm transition-all duration-200 shadow-md disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> Logging in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-slate-600 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">
              Register Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}