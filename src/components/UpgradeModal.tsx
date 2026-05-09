import React from 'react';
import { Button } from './ui/button';
import { X, CheckCircle2 } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl p-6 sm:p-8 relative flex flex-col max-h-[95vh]">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>
        
        {/* Header */}
        <div className="text-center mb-4 sm:mb-8 shrink-0">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Scale Your Command Center</h2>
          <p className="text-slate-500 mt-2">Upgrade your deployment to automate commission routing and handle higher volume.</p>
        </div>

        {/* The Pricing Grid Wrapper */}
        <div className="overflow-y-auto px-4 py-8 -mx-4 -my-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
            {/* Card 1: Velocity Core */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col h-full">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-slate-900">Velocity Core</h3>
              <p className="text-sm font-medium text-slate-500 mt-1 h-10">Essential dispute-free routing.</p>
            </div>
            <div className="flex items-baseline mb-6">
              <span className="text-3xl font-bold tracking-tight text-slate-900">₱6,999</span>
              <span className="text-slate-500 ml-1 text-sm font-medium">/ mo</span>
            </div>
            <ul className="space-y-4 flex-grow mb-8">
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Automated Real Estate Math</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Eliminates Excel errors</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Supports 15 Agents</span>
              </li>
            </ul>
            <Button disabled className="w-full bg-slate-200 text-slate-500 font-bold uppercase tracking-widest text-sm py-6 h-auto cursor-not-allowed">
              Current Tier
            </Button>
          </div>

          {/* Card 2: Growth Engine (Highlight) */}
          <div className="bg-white border-2 border-blue-500 rounded-xl p-6 flex flex-col h-full relative shadow-[0_0_20px_rgba(59,130,246,0.15)] transform md:-translate-y-2">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="bg-blue-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full whitespace-nowrap shadow-sm">
                Industry Standard
              </span>
            </div>
            <div className="mb-4 mt-2">
              <h3 className="text-xl font-bold text-slate-900">Growth Engine</h3>
              <p className="text-sm font-medium text-slate-500 mt-1 h-10">Multi-Project Scale & Payroll Automation.</p>
            </div>
            <div className="flex items-baseline mb-6">
              <span className="text-4xl font-bold tracking-tight text-blue-600">₱19,999</span>
              <span className="text-slate-500 ml-1 text-sm font-medium">/ mo</span>
            </div>
            <ul className="space-y-4 flex-grow mb-8">
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm font-medium">Unlocks 20 Developer Projects</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm font-medium">Eliminates Accounting Payroll</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm font-bold text-slate-900">Supports 50 Agents</span>
              </li>
            </ul>
            <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white border-0 shadow-lg font-bold uppercase tracking-widest text-sm py-6 h-auto transition-all">
              Upgrade to Growth
            </Button>
          </div>

          {/* Card 3: Enterprise Command */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col h-full">
            <div className="mb-4">
              <h3 className="text-xl font-bold text-slate-900">Enterprise Command</h3>
              <p className="text-sm font-medium text-slate-500 mt-1 h-10">Full autonomous logistics and cross-industry routing.</p>
            </div>
            <div className="flex items-baseline mb-6">
              <span className="text-3xl font-bold tracking-tight text-slate-900">₱49,999</span>
              <span className="text-slate-500 ml-1 text-sm font-medium">/ mo</span>
            </div>
            <ul className="space-y-4 flex-grow mb-8">
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Unlocks Insurance Matrix</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Custom White-labeling</span>
              </li>
              <li className="flex items-start">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 mr-3 shrink-0" />
                <span className="text-slate-700 text-sm">Unlimited Agents & Projects</span>
              </li>
            </ul>
            <Button className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold uppercase tracking-widest text-sm py-6 h-auto border-0 shadow-md transition-colors">
              Contact Architect
            </Button>
          </div>

        </div>
      </div>
    </div>
  </div>
  );
}
