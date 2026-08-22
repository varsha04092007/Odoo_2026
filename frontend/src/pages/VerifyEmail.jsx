import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { verifyEmailToken } from '../services/authService';
import { CheckCircle2, XCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const VerifyEmail = () => {
  const { token } = useParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const doVerify = async () => {
      try {
        const res = await verifyEmailToken(token);
        setSuccess(true);
        setMessage(res.message || 'Email verified successfully!');
      } catch (err) {
        setSuccess(false);
        setMessage(err.response?.data?.message || 'Verification token is invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      doVerify();
    } else {
      setLoading(false);
      setMessage('No verification token provided.');
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center">
        {loading ? (
          <div className="py-8 flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold text-slate-300">Verifying your email address...</p>
          </div>
        ) : success ? (
          <div className="space-y-4">
            <div className="inline-flex p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">Email Verified!</h2>
            <p className="text-xs text-slate-300">{message}</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/30 mt-4"
            >
              Sign In Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="inline-flex p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-400">
              <XCircle className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">Verification Failed</h2>
            <p className="text-xs text-slate-300">{message}</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition mt-4"
            >
              Return to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
