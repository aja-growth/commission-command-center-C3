import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ChevronLeft, Trophy, Medal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PipelineFilterBar } from '../components/Deals/PipelineFilterBar';
import { useAuth } from '../context/AuthContext';

export default function Reports() {
  const navigate = useNavigate();

  const topPerformers = [
    { id: 1, name: 'Maria Santos', deals: 12, volume: '₱18,500,000' },
    { id: 2, name: 'Juan Dela Cruz', deals: 8, volume: '₱11,200,000' },
  ];

  const auditLedger = [
    { id: 1, date: '2026-05-01', developer: 'Century Properties (Phirst Park Homes)', agent: 'Juan Dela Cruz', role: 'agent', gross: '₱2,200,000', agentCut: '₱110,000', house: '₱22,000', status: 'Paid' },
    { id: 2, date: '2026-05-02', developer: 'AboitizLand (The Villages at LIMA)', agent: 'Maria Santos', role: 'manager', gross: '₱4,500,000', agentCut: '₱225,000', house: '₱45,000', status: 'Pending' },
    { id: 3, date: '2026-05-03', developer: 'Vista Land (Lumina Homes - Bauan)', agent: 'Mark Reyes', role: 'agent', gross: '₱1,800,000', agentCut: '₱90,000', house: '₱18,000', status: 'Approved' },
    { id: 4, date: '2026-05-04', developer: 'SMDC (Hope Residences)', agent: 'Elena Gomez', role: 'director', gross: '₱3,200,000', agentCut: '₱160,000', house: '₱32,000', status: 'Pending' },
  ];

  const StatusBadge = ({ status }: { status: string }) => {
    switch (status) {
      case 'Pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-500 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">Pending</span>;
      case 'Approved':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">Approved</span>;
      case 'Paid':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">Paid</span>;
      default:
        return null;
    }
  };

  const { userProfile } = useAuth();
  const [filters, setFilters] = React.useState<any>({
    search: '',
    developer: 'all',
    sortBy: 'newest'
  });

  const developers = Array.from(new Set(auditLedger.map(tx => tx.developer)));

  const filteredLedger = auditLedger.filter(tx => {
    const matchesSearch = tx.agent.toLowerCase().includes(filters.search.toLowerCase());
    const matchesDev = filters.developer === 'all' || tx.developer === filters.developer;
    return matchesSearch && matchesDev;
  }).sort((a, b) => {
    if (filters.sortBy === 'value') {
      const volA = parseInt(a.gross.replace(/[^0-9]/g, ''));
      const volB = parseInt(b.gross.replace(/[^0-9]/g, ''));
      return volB - volA;
    }
    return 0;
  });

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 pt-2 font-sans -m-4 sm:-m-8">
      <div className="max-w-6xl mx-auto space-y-8 pt-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col space-y-4 mb-top">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center text-sm text-slate-400 hover:text-white transition-colors w-fit"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </button>
          
          <div>
            <div className="text-sm font-semibold uppercase tracking-widest text-slate-400 mb-2">AJA Sarah Marketer</div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Reports & Audit Ledger</h2>
            <p className="text-slate-400 mt-2 text-sm">Master Audit Ledger for AJA Sarah Marketer.</p>
          </div>
        </div>

        <PipelineFilterBar 
          role={userProfile?.role || 'agent'} 
          developers={developers}
          onFilterChange={setFilters}
        />

        {/* Top Performers Widget */}
        <Card className="bg-white/5 backdrop-blur-md border-x-slate-800 border-b-slate-800 border-t border-t-emerald-500/50 rounded-xl overflow-hidden shadow-[0_-4px_15px_rgba(16,185,129,0.1)]">
          <CardHeader className="border-b border-slate-800/50 bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-white tracking-wide flex items-center">
              Top Performers 
              <span className="text-xs font-normal text-slate-400 ml-2 normal-case tracking-normal">
                (Lipa & Batangas Region)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="text-[10px] uppercase bg-slate-900 text-slate-500 border-b border-slate-800 font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Agent Name</th>
                    <th className="px-6 py-4">Total Deals Closed</th>
                    <th className="px-6 py-4">Total Volume Generated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {topPerformers.map((performer, index) => (
                    <tr key={performer.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-5 font-medium text-slate-200 flex items-center">
                        {index === 0 && <Trophy className="w-4 h-4 text-yellow-500 mr-2" />}
                        {index === 1 && <Medal className="w-4 h-4 text-slate-300 mr-2" />}
                        {index > 1 && <div className="w-6 mr-2"></div>}
                        {performer.name}
                      </td>
                      <td className="px-6 py-5 font-mono">{performer.deals}</td>
                      <td className="px-6 py-5 font-mono font-semibold text-emerald-400">{performer.volume}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Master Audit Ledger Table */}
        <Card className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden shadow-xl">
          <CardHeader className="border-b border-slate-800/50 bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-white tracking-wide">
              Master Audit Ledger
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                <thead className="text-[10px] uppercase bg-slate-900 text-slate-500 border-b border-slate-800 font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Developer / Project</th>
                    <th className="px-6 py-4">Agent</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Gross Value</th>
                    <th className="px-6 py-4">Agent Cut</th>
                    {(userProfile?.role === 'brokerage_admin' || userProfile?.role === 'super_admin') && <th className="px-6 py-4">House Retained</th>}
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredLedger.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-5 font-mono text-xs">{tx.date}</td>
                      <td className="px-6 py-5 font-medium text-slate-300">{tx.developer}</td>
                      <td className="px-6 py-5 font-medium text-slate-200">{tx.agent}</td>
                      <td className="px-6 py-5 font-medium text-slate-400">{tx.role}</td>
                      <td className="px-6 py-5 font-mono font-semibold text-white">{tx.gross}</td>
                      <td className="px-6 py-5 font-mono text-emerald-400 font-semibold">{tx.agentCut}</td>
                      {(userProfile?.role === 'brokerage_admin' || userProfile?.role === 'super_admin') && <td className="px-6 py-5 font-mono text-purple-400 font-semibold">{tx.house}</td>}
                      <td className="px-6 py-5"><StatusBadge status={tx.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
