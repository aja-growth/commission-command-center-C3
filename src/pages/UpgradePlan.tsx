import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ChevronLeft, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UpgradePlan() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 pt-2 font-sans -m-4 sm:-m-8">
      <div className="max-w-6xl mx-auto space-y-12 pt-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col space-y-4">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center text-sm text-slate-400 hover:text-white transition-colors w-fit"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </button>
          
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Infrastructure Scaling & Licensing</h2>
            <p className="text-slate-400 mt-2 text-sm max-w-2xl">Upgrade your command center to eliminate operational bottlenecks and handle higher agent volume.</p>
          </div>
        </div>

        {/* The Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center max-w-5xl mx-auto">
          
          {/* Card 1: Velocity Core */}
          <Card className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden relative flex flex-col h-full shadow-lg">
            <CardHeader className="border-b border-slate-800/50 bg-slate-900/50 p-6 pb-8">
              <div className="flex justify-between items-start mb-4">
                <CardTitle className="text-xl font-bold text-white tracking-wide">Velocity Core</CardTitle>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-slate-800 text-slate-300 border border-slate-700">Active Plan</span>
              </div>
              <div className="flex items-baseline text-white">
                <span className="text-3xl font-bold tracking-tight">₱6,999</span>
                <span className="text-slate-400 ml-1 text-sm font-medium">/ mo</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 flex-grow flex flex-col">
              <p className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6">Dispute-Free Real Estate Routing</p>
              <ul className="space-y-4 flex-grow mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Automated Real Estate/Mortgage Math</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Eliminates Excel errors</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Supports 15 Agents</span>
                </li>
              </ul>
              <Button disabled variant="outline" className="w-full bg-slate-900/50 border-slate-700 text-slate-500 font-bold uppercase tracking-widest text-sm py-6 h-auto">
                Current Tier
              </Button>
            </CardContent>
          </Card>

          {/* Card 2: Growth Engine (Highlight) */}
          <div className="relative transform md:scale-105 z-10 h-full">
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/20 to-transparent rounded-xl blur-xl"></div>
            <Card className="bg-slate-900 backdrop-blur-md border-x-slate-800 border-b-slate-800 border-t-2 border-t-indigo-500 rounded-xl overflow-hidden relative flex flex-col h-full shadow-[0_0_30px_rgba(79,70,229,0.15)]">
              <CardHeader className="border-b border-slate-800/50 bg-slate-900/80 p-6 pb-8">
                <div className="flex justify-between items-start mb-4">
                  <CardTitle className="text-xl font-bold text-white tracking-wide">Growth Engine</CardTitle>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Recommended for Scale</span>
                </div>
                <div className="flex items-baseline text-white">
                  <span className="text-4xl font-bold tracking-tight text-indigo-100">₱19,999</span>
                  <span className="text-slate-400 ml-1 text-sm font-medium">/ mo</span>
                </div>
              </CardHeader>
              <CardContent className="p-6 flex-grow flex flex-col bg-slate-900/50">
                <p className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-6">Multi-Industry Scale & HR Elimination</p>
                <ul className="space-y-4 flex-grow mb-8">
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                    <span className="text-slate-300 text-sm">Unlocks Insurance Matrix</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                    <span className="text-slate-300 text-sm">Eliminates Accounting Payroll</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                    <span className="text-slate-300 text-sm font-semibold">Supports 100 Agents</span>
                  </li>
                </ul>
                <Button className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white border-0 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] font-bold uppercase tracking-widest text-sm py-6 h-auto transition-all">
                  Initiate Upgrade
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Card 3: Enterprise Command */}
          <Card className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden relative flex flex-col h-full shadow-lg">
            <CardHeader className="border-b border-slate-800/50 bg-slate-900/50 p-6 pb-8">
              <div className="flex justify-between items-start mb-4">
                <CardTitle className="text-xl font-bold text-white tracking-wide">Enterprise Command</CardTitle>
              </div>
              <div className="flex items-baseline text-white">
                <span className="text-3xl font-bold tracking-tight">₱49,999</span>
                <span className="text-slate-400 ml-1 text-sm font-medium">/ mo</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 flex-grow flex flex-col">
              <p className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6">Institutional Authority & Security</p>
              <ul className="space-y-4 flex-grow mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Custom Brand Injection</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Unlimited Agents</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                  <span className="text-slate-400 text-sm">Cold-Storage Backups</span>
                </li>
              </ul>
              <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold uppercase tracking-widest text-sm py-6 h-auto border-0 transition-colors">
                Contact Architect
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
