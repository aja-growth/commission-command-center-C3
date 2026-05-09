import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { auth, db } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { setMockAuth } = useAuth();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [webAuthnSupported, setWebAuthnSupported] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if WebAuthn is supported
    if (window.PublicKeyCredential) {
      setWebAuthnSupported(true);
    } else {
      setWebAuthnSupported(false);
    }
  }, []);

  const handleBypass = async (role: 'super_admin' | 'brokerage_admin' | 'director' | 'manager' | 'agent') => {
    setLoadingRole(role);
    
    // Simulate network delay for premium feel
    await new Promise(resolve => setTimeout(resolve, 800));

    if (role === 'agent') {
      setMockAuth(
        { uid: 'demo-agent-123', email: 'agent@demo.sm' },
        {
          uid: 'demo-agent-123',
          email: 'agent@demo.sm',
          role: 'agent',
          brokerageId: 'demo-brokerage',
          agencyId: 'demo-agency-123',
          managerUid: 'demo-manager-123',
          directorUid: 'demo-director-123'
        }
      );
    } else if (role === 'manager') {
      setMockAuth(
        { uid: 'demo-manager-123', email: 'manager@demo.sm' },
        {
          uid: 'demo-manager-123',
          email: 'manager@demo.sm',
          role: 'manager',
          brokerageId: 'demo-brokerage',
          agencyId: 'demo-agency-123',
          managerUid: null,
          directorUid: 'demo-director-123'
        }
      );
    } else if (role === 'director') {
      setMockAuth(
        { uid: 'demo-director-123', email: 'director@demo.sm' },
        {
          uid: 'demo-director-123',
          email: 'director@demo.sm',
          role: 'director',
          brokerageId: 'demo-brokerage',
          agencyId: 'demo-agency-123',
          managerUid: null,
          directorUid: null
        }
      );
    } else if (role === 'brokerage_admin') {
      setMockAuth(
        { uid: 'demo-agency-123', email: 'admin@demo.sm' },
        {
          uid: 'demo-agency-123',
          email: 'admin@demo.sm',
          role: 'brokerage_admin',
          brokerageId: 'demo-brokerage',
          agencyId: 'demo-agency-123',
          managerUid: null,
          directorUid: null
        }
      );
    } else if (role === 'super_admin') {
      setMockAuth(
        { uid: 'demo-super-admin', email: 'super@demo.sm' },
        {
          uid: 'demo-super-admin',
          email: 'super@demo.sm',
          role: 'super_admin',
          brokerageId: 'demo-brokerage',
          managerUid: null,
          directorUid: null
        }
      );
    }
    setLoadingRole(null);
    navigate('/');
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#0F172A] relative">
      
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-full lg:w-1/2 bg-[#0F172A] justify-start items-start px-8 lg:px-16 pt-16 lg:pt-[40vh] pb-12 lg:pb-16 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-[#6B4623]/20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#0F172A]/90 to-[#6B4623]/10"></div>
        
        <div className="z-10 max-w-xl lg:-mt-20 flex flex-col items-start">
          <img src="/AJA-Sarah-Marketer-wht-OR.png" alt="AJA SM Logo" className="h-12 mb-6 drop-shadow-md" />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#b29b5c] to-[#6D4928] tracking-tight">Commission<br/>Command Center</h1>
          <p className="text-slate-400 text-lg lg:text-xl leading-relaxed mb-8 mt-6 max-w-md">
            Enterprise-grade revenue management powered by zero-trust biometric security infrastructure.
          </p>
          
          <div className={cn(
            "inline-flex items-center px-3 py-1.5 rounded-full border text-sm font-medium tracking-wide transition-colors",
            webAuthnSupported 
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
              : "bg-red-500/10 text-red-400 border-red-500/20"
          )}>
            <span className={cn(
              "w-2 h-2 rounded-full mr-2 animate-pulse",
              webAuthnSupported ? "bg-emerald-500" : "bg-red-500"
            )}></span>
            {webAuthnSupported ? "Biometric Gateways Active" : "Biometric Gateways Unavailable"}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col w-full lg:w-1/2 bg-[#0F172A] items-center justify-center p-4 sm:p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#6B4623]/5 to-transparent pointer-events-none"></div>
        
        <div className="w-full max-w-md z-10">
          <Card className="border-slate-200 shadow-2xl rounded-2xl bg-white">
            <CardHeader className="text-center pb-6">
              <img src="/aja-sm2.png" alt="AJA SM Logo" className="h-11 mx-auto mb-2 object-contain" />
              <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">Access Gateway</CardTitle>
              <CardDescription className="text-slate-500">
                Select a role to bypass biometric auth (Dev Mode)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-3">
                <Button 
                   className="w-full bg-slate-900 text-white hover:bg-red-600 hover:text-white h-12 rounded-xl transition-colors font-medium border border-transparent hover:border-red-500 hover:shadow-lg"
                   onClick={() => handleBypass('super_admin')}
                   disabled={!!loadingRole}
                >
                  {loadingRole === 'super_admin' ? 'Initializing...' : 'Access as Super Admin'}
                </Button>
                
                <Button 
                   className="w-full bg-white text-slate-900 hover:bg-orange-500 hover:text-white h-12 rounded-xl border border-slate-200 hover:border-orange-400 transition-colors font-medium shadow-sm hover:shadow-lg"
                   onClick={() => handleBypass('brokerage_admin')}
                   disabled={!!loadingRole}
                >
                  {loadingRole === 'brokerage_admin' ? 'Initializing...' : 'Access as Brokerage Admin'}
                </Button>

                <Button 
                   className="w-full bg-white text-slate-900 hover:bg-purple-600 hover:text-white h-12 rounded-xl border border-slate-200 hover:border-purple-500 transition-colors font-medium shadow-sm hover:shadow-lg"
                   onClick={() => handleBypass('director')}
                   disabled={!!loadingRole}
                >
                  {loadingRole === 'director' ? 'Initializing...' : 'Access as Director'}
                </Button>

                <Button 
                   className="w-full bg-white text-slate-900 hover:bg-blue-600 hover:text-white h-12 rounded-xl border border-slate-200 hover:border-blue-500 transition-colors font-medium shadow-sm hover:shadow-lg"
                   onClick={() => handleBypass('manager')}
                   disabled={!!loadingRole}
                >
                  {loadingRole === 'manager' ? 'Initializing...' : 'Access as Manager'}
                </Button>

                <Button 
                   className="w-full bg-white text-slate-900 hover:bg-emerald-600 hover:text-white h-12 rounded-xl border border-slate-200 hover:border-emerald-500 transition-colors font-medium shadow-sm hover:shadow-lg"
                   onClick={() => handleBypass('agent')}
                   disabled={!!loadingRole}
                >
                  {loadingRole === 'agent' ? 'Initializing...' : 'Access as Agent'}
                </Button>
              </div>

              <p className="text-xs text-slate-400 mt-6 flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                </svg> 
                Edge-Encrypted Auth Protocol
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
