import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2, BrainCircuit, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { Card, Button } from '../components/ui';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('No verification token found. Please check your email link.');
      return;
    }

    api.get(`/auth/verify-email?token=${token}`)
      .then((res) => {
        setStatus('success');
        setMessage(res.data.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(
          err.response?.data?.detail ||
          'Verification failed. The link may have expired or already been used.'
        );
      });
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-[#05050a] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-[440px] relative z-10 animate-in fade-in zoom-in duration-700">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-accent shadow-[0_20px_50px_rgba(99,102,241,0.3)] mb-6">
            <BrainCircuit className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white mb-2">AI Resume</h1>
          <p className="text-muted font-medium">Email Verification</p>
        </div>

        <Card className="p-10 border-accent/10 bg-[#10101a]/80 backdrop-blur-xl shadow-2xl text-center">
          {status === 'loading' && (
            <div className="space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-accent/10 flex items-center justify-center">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
              </div>
              <div>
                <h2 className="text-xl font-bold mb-2">Verifying Your Email</h2>
                <p className="text-muted text-sm">Please wait a moment...</p>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center border border-success/20">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <div>
                <h2 className="text-2xl font-black mb-3 text-success">Email Verified!</h2>
                <p className="text-muted text-sm leading-relaxed mb-8">{message}</p>
                <Link to="/login">
                  <Button className="w-full py-4 font-black text-base gap-2">
                    Sign In to Dashboard
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-danger/10 flex items-center justify-center border border-danger/20">
                <XCircle className="w-10 h-10 text-danger" />
              </div>
              <div>
                <h2 className="text-2xl font-black mb-3 text-danger">Verification Failed</h2>
                <p className="text-muted text-sm leading-relaxed mb-8">{message}</p>
                <div className="space-y-3">
                  <Link to="/login">
                    <Button className="w-full py-4 font-black text-base gap-2">
                      Back to Login
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button variant="secondary" className="w-full py-4 font-black text-base">
                      Create New Account
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
