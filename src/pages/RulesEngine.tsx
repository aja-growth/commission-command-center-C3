import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ChevronLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RulesEngine() {
  const navigate = useNavigate();
  
  const [house, setHouse] = useState<number>(10);
  const [director, setDirector] = useState<number>(5);
  const [manager, setManager] = useState<number>(10);
  const [agent, setAgent] = useState<number>(75);

  const total = (Number(house) || 0) + (Number(director) || 0) + (Number(manager) || 0) + (Number(agent) || 0);
  const isValid = total === 100;

  const simulationValue = 1000000;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0 }).format(value);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 pt-2 font-sans -m-4 sm:-m-8">
      <div className="max-w-6xl mx-auto space-y-8 pt-8">
        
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
            <h2 className="text-3xl font-bold text-white tracking-tight">Global Commission Matrix</h2>
            <p className="text-slate-400 mt-2 text-sm">Define autonomous multi-tier revenue routing and mathematical limits.</p>
          </div>
        </div>

        {/* The Cryptographic Math Configuration Form */}
        <Card className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <CardHeader className="border-b border-slate-800/50 bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-white tracking-wide">
              Global Split Mathematics
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">House Retained (%)</label>
                <Input 
                  type="number" 
                  value={house} 
                  onChange={(e) => setHouse(Number(e.target.value))}
                  className="bg-slate-900/50 border-slate-700 text-white font-mono text-lg focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Director Override (%)</label>
                <Input 
                  type="number" 
                  value={director} 
                  onChange={(e) => setDirector(Number(e.target.value))}
                  className="bg-slate-900/50 border-slate-700 text-white font-mono text-lg focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Manager Override (%)</label>
                <Input 
                  type="number" 
                  value={manager} 
                  onChange={(e) => setManager(Number(e.target.value))}
                  className="bg-slate-900/50 border-slate-700 text-white font-mono text-lg focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Agent Cut (%)</label>
                <Input 
                  type="number" 
                  value={agent} 
                  onChange={(e) => setAgent(Number(e.target.value))}
                  className="bg-slate-900/50 border-slate-700 text-white font-mono text-lg focus:border-blue-500"
                />
              </div>
            </div>

            {/* Mathematical Validation UI */}
            <div className="space-y-4">
              <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex shadow-inner">
                <div style={{ width: `${Math.min(house, 100)}%` }} className="h-full bg-purple-500 transition-all"></div>
                <div style={{ width: `${Math.min(director, 100)}%` }} className="h-full bg-indigo-500 transition-all"></div>
                <div style={{ width: `${Math.min(manager, 100)}%` }} className="h-full bg-blue-500 transition-all"></div>
                <div style={{ width: `${Math.min(agent, 100)}%` }} className="h-full bg-emerald-500 transition-all"></div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="text-sm font-mono text-slate-400">Total: {total}%</div>
                {isValid ? (
                  <div className="flex items-center text-emerald-400 text-sm font-semibold tracking-wide">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    System Validated: 100% Distributed
                  </div>
                ) : (
                  <div className="flex items-center text-red-500 text-sm font-semibold tracking-wide px-3 py-1 bg-red-500/10 rounded-full border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.15)]">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    CRITICAL FAULT: Distribution must equal exactly 100%
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Simulation Node */}
        <Card className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-xl mt-6">
          <CardHeader className="border-b border-slate-800/50 bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-white tracking-wide">
              Live Split Simulation <span className="text-slate-400 font-normal ml-2 tracking-normal">(₱1,000,000 Gross Value)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-5 rounded-lg bg-slate-900/50 border border-slate-800 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-purple-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">House Retained</span>
                <span className="text-xl font-mono text-purple-400 relative z-10">{formatCurrency(simulationValue * (house / 100))}</span>
              </div>
              <div className="p-5 rounded-lg bg-slate-900/50 border border-slate-800 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-indigo-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Director Cut</span>
                <span className="text-xl font-mono text-indigo-400 relative z-10">{formatCurrency(simulationValue * (director / 100))}</span>
              </div>
              <div className="p-5 rounded-lg bg-slate-900/50 border border-slate-800 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-blue-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Manager Cut</span>
                <span className="text-xl font-mono text-blue-400 relative z-10">{formatCurrency(simulationValue * (manager / 100))}</span>
              </div>
              <div className="p-5 rounded-lg bg-slate-900/50 border border-slate-800 flex flex-col justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-emerald-500/5 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Agent Cut</span>
                <span className="text-xl font-mono text-emerald-400 relative z-10">{formatCurrency(simulationValue * (agent / 100))}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Execution */}
        <div className="pt-4">
          <Button 
            disabled={!isValid}
            className={`w-full py-6 text-sm uppercase tracking-widest font-bold border-0 transition-all duration-300 rounded-xl ${
              isValid 
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)]' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
            }`}
          >
            Lock & Deploy Cryptographic Math
          </Button>
        </div>

      </div>
    </div>
  );
}
