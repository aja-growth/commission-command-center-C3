import React, { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, query, where, serverTimestamp, increment } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Brokerage, DeveloperNode, Deal, DealStatus } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Settings, TrendingUp } from 'lucide-react';
import { DealCard } from '../components/Deals/DealCard';
import { RevisionModal } from '../components/Deals/RevisionModal';
import { PipelineFilterBar } from '../components/Deals/PipelineFilterBar';

export default function BrokerageAdminPortal() {
  const { userProfile } = useAuth();
  const [brokerage, setBrokerage] = useState<Brokerage | null>(null);
  const [nodes, setNodes] = useState<DeveloperNode[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isInjecting, setIsInjecting] = useState(false);
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'settled'>('pending');

  // Modal states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isNodeOpen, setIsNodeOpen] = useState(false);
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  // Form states
  const [nodeId, setNodeId] = useState('');
  const [devName, setDevName] = useState('');
  const [grossRate, setGrossRate] = useState('5');
  const [agentSplit, setAgentSplit] = useState('60');
  const [managerSplit, setManagerSplit] = useState('10');
  const [directorSplit, setDirectorSplit] = useState('10');

  useEffect(() => {
    if (!userProfile?.brokerageId || userProfile.role !== 'brokerage_admin') return;

    const bRef = doc(db, 'brokerages', userProfile.brokerageId);
    const unSubBrokerage = onSnapshot(bRef, (snap) => {
      if (snap.exists()) {
        setBrokerage(snap.data() as Brokerage);
      }
    });

    const nRef = collection(db, 'developerNodes');
    const qNodes = query(nRef, where('brokerageId', '==', userProfile.brokerageId));
    const unSubNodes = onSnapshot(qNodes, (snap) => {
      const results: DeveloperNode[] = [];
      snap.forEach(doc => results.push(doc.data() as DeveloperNode));
      setNodes(results);
    });

    const dRef = collection(db, 'deals');
    const qDeals = query(dRef, where('agencyId', '==', userProfile.agencyId || userProfile.brokerageId));
    const unSubDeals = onSnapshot(qDeals, (snap) => {
      const results: Deal[] = snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Deal[];
      setDeals(results);
    });

    return () => {
      unSubBrokerage();
      unSubNodes();
      unSubDeals();
    };
  }, [userProfile]);
  
  const [filters, setFilters] = useState<any>({
    search: '',
    developer: 'all',
    sortBy: 'newest',
    selectedDirector: 'all',
    selectedManager: 'all'
  });

  // Smart Merge Logic: Group by client + developer, take latest values but MERGE audit history
  const deduplicateDeals = (dealList: Deal[]) => {
    const groups = new Map<string, Deal[]>();
    dealList.forEach(deal => {
      const key = `${deal.clientName}-${deal.developerNodeId}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(deal);
    });

    return Array.from(groups.values()).map(group => {
      const sorted = [...group].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      const latest = sorted[0];
      
      const mergedAuditTrail = group
        .flatMap(d => d.auditTrail || [])
        .sort((a, b) => {
          const tA = a.timestamp?.seconds || new Date(a.timestamp).getTime() / 1000 || 0;
          const tB = b.timestamp?.seconds || new Date(b.timestamp).getTime() / 1000 || 0;
          return tA - tB;
        });

      return { ...latest, auditTrail: mergedAuditTrail };
    });
  };

  const filteredDeals = deduplicateDeals(deals.filter(deal => {
    const matchesSearch = deal?.agentName?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesDev = filters.developer === 'all' || deal?.developerName === filters.developer;
    const matchesDirector = filters.selectedDirector === 'all' || deal?.directorUid === filters.selectedDirector;
    const matchesManager = filters.selectedManager === 'all' || deal?.managerUid === filters.selectedManager;
    return matchesSearch && matchesDev && matchesDirector && matchesManager;
  })).sort((a, b) => {
    if (filters.sortBy === 'value') return (b.totalContractPrice || 0) - (a.totalContractPrice || 0);
    if (filters.sortBy === 'oldest') return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
    return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
  });

  // KPI Calculations with Stability Patch (Sync with deduplicated/filtered deals)
  const totalGrossVolume = filteredDeals.reduce((sum, d) => sum + (d?.grossCommission || 0), 0);
  const totalHouseRevenue = filteredDeals.reduce((sum, d) => sum + (d?.financials?.houseCut || 0), 0);
  const pendingBrokerageDealsCount = filteredDeals.filter(d => d?.status === 'PENDING_BROKERAGE').length;

  const handleExecute = async (deal: Deal) => {
    try {
      await updateDoc(doc(db, 'deals', deal.id), {
        status: 'APPROVED_FINAL' as DealStatus,
        currentHandlerRole: 'brokerage_admin',
        auditTrail: [
          ...(deal.auditTrail || []),
          {
            action: 'Approved for Payout',
            role: 'brokerage_admin',
            timestamp: new Date(),
            comment: 'Deal approved. Ready for commission release.'
          }
        ]
      });
    } catch (error) {
      console.error("Error executing deal:", error);
    }
  };

  const handleSettle = async (deal: Deal) => {
    try {
      await updateDoc(doc(db, 'deals', deal.id), {
        status: 'SETTLED' as DealStatus,
        currentHandlerRole: 'none',
        auditTrail: [
          ...(deal.auditTrail || []),
          {
            action: 'Payment Released',
            role: 'brokerage_admin',
            timestamp: new Date(),
            comment: 'Commission disbursement finalized.'
          }
        ]
      });
    } catch (error) {
      console.error("Error settling deal:", error);
    }
  };

  const handleOpenRevision = async (deal: Deal, reason?: string) => {
    if (reason) {
      try {
        await updateDoc(doc(db, 'deals', deal.id), {
          status: 'action_required' as DealStatus,
          currentHandlerRole: 'agent',
          kickbackReason: reason,
          kickbackCount: increment(1),
          auditTrail: [
            ...(deal.auditTrail || []),
            {
              action: 'Return Requested',
              role: 'brokerage_admin',
              timestamp: new Date(),
              comment: reason
            }
          ]
        });
      } catch (error) {
        console.error("Error executing return:", error);
      }
    } else {
      setSelectedDeal(deal);
      setIsRevisionOpen(true);
    }
  };

  const handleRevisionSubmit = async (reason: string) => {
    if (!selectedDeal) return;

    try {
      await updateDoc(doc(db, 'deals', selectedDeal.id), {
        status: 'action_required' as DealStatus,
        currentHandlerRole: 'agent',
        kickbackReason: reason,
        kickbackCount: increment(1),
        auditTrail: [
          ...selectedDeal.auditTrail,
          {
            action: 'Kickback Requested',
            role: 'brokerage_admin',
            timestamp: new Date(),
            comment: reason
          }
        ]
      });
      setSelectedDeal(null);
    } catch (error) {
      console.error("Error requesting revision:", error);
    }
  };

  const handleInjectVIP = async () => {
    if (!userProfile?.brokerageId) return;
    setIsInjecting(true);
    try {
      const id = `VIP-${Date.now()}`;
      await setDoc(doc(db, 'deals', id), {
        id,
        brokerageId: userProfile.brokerageId,
        agentUid: userProfile.uid,
        agentName: "Executive Agent",
        developerNodeId: nodes[0]?.id || 'demo-node',
        totalContractPrice: 8000000,
        grossCommission: 400000,
        status: 'PENDING_BROKERAGE',
        currentHandlerRole: 'brokerage_admin',
        financials: {
          agentCut: 250000,
          houseCut: 50000,
          managerCut: 50000,
          directorCut: 50000
        },
        auditTrail: [{
          action: 'Created (Injected)',
          role: 'super_admin',
          timestamp: new Date(),
          comment: 'VIP demo deal injected.'
        }],
        createdAt: serverTimestamp()
      });
    } finally {
      setIsInjecting(false);
    }
  };

  const saveNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile?.brokerageId) return;
    const id = nodeId || crypto.randomUUID();
    await setDoc(doc(db, 'developerNodes', id), {
      id,
      brokerageId: userProfile.brokerageId,
      developerName: devName,
      grossRate: parseFloat(grossRate),
      agentSplit: parseFloat(agentSplit),
      managerSplit: parseFloat(managerSplit),
      directorSplit: parseFloat(directorSplit)
    });
    setIsNodeOpen(false);
    resetNodeForm();
  };

  const resetNodeForm = () => {
    setNodeId(''); setDevName(''); setGrossRate('5');
    setAgentSplit('60'); setManagerSplit('10'); setDirectorSplit('10');
  };

  if (!userProfile) return null;

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-6 font-sans bg-[#0F172A] min-h-screen text-slate-200 -m-4 sm:-m-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 sm:mb-8 gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Overview of AJA Group Realty</h1>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          {/* Action buttons removed per directive */}
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-[#FACC15] uppercase tracking-wider mb-2">Total House Revenue</p>
          <p className="text-xl sm:text-3xl font-black text-emerald-500">₱{totalHouseRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Gross Volume</p>
          <p className="text-xl sm:text-3xl font-bold text-white">₱{totalGrossVolume.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Queue (Broker)</p>
          <p className="text-xl sm:text-3xl font-bold text-amber-500">{pendingBrokerageDealsCount}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 sm:p-5 shadow-sm">
          <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Active Nodes</p>
          <p className="text-xl sm:text-3xl font-bold text-blue-400">{nodes.length}</p>
        </div>
      </div>

      <PipelineFilterBar 
        role={userProfile.role} 
        developers={nodes.map(n => n.developerName)}
        onFilterChange={setFilters}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* DEVELOPER NODES */}
        <Card className="border-slate-700 bg-slate-800 shadow-sm text-slate-200">
          <CardHeader className="flex flex-row space-y-0 justify-between items-center border-b border-slate-700 bg-slate-900/50">
            <CardTitle className="text-lg font-bold text-white">Developer Nodes</CardTitle>
            {(userProfile.role === 'brokerage_admin' || userProfile.role === 'super_admin') && (
              <Button size="sm" onClick={() => setIsNodeOpen(true)} className="bg-[#6B4623] hover:bg-[#5A3A1D] text-white border border-[#8B5A2B]/50">+ Add Developer</Button>
            )}
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {nodes.map(n => (
                <div key={n.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border border-slate-700 rounded-lg bg-slate-900/50 hover:border-slate-600 transition-colors gap-3">
                  <div>
                    <div className="font-bold text-white">{n.developerName}</div>
                    <div className="text-[11px] text-slate-400 font-medium uppercase tracking-tight mt-1">
                      Gross: <span className="text-emerald-400">{n.grossRate}%</span> | Agent: {n.agentSplit}% | House: <span className="text-amber-500">{(100 - (Number(n.agentSplit || 0) + Number(n.managerSplit || 0) + Number(n.directorSplit || 0))).toFixed(1)}%</span>
                    </div>
                  </div>
                  {(userProfile.role === 'brokerage_admin' || userProfile.role === 'super_admin') && (
                    <Button variant="ghost" size="sm" className="text-red-400 hover:bg-red-500/10 w-full sm:w-auto" onClick={() => deleteDoc(doc(db, 'developerNodes', n.id))}>Delete</Button>
                  )}
                </div>
              ))}
              {nodes.length === 0 && <p className="text-center py-8 text-slate-500 text-sm italic">No developer nodes configured.</p>}
            </div>
          </CardContent>
        </Card>

        {/* APPROVAL PIPELINE */}
        <Card className="border-slate-700 bg-slate-800 shadow-sm text-slate-200">
          <CardHeader className="border-b border-slate-700 bg-slate-900/50 p-0">
            <div className="flex w-full">
              <button 
                onClick={() => setActiveTab('pending')}
                className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'pending' ? 'bg-purple-600/20 text-purple-400 border-b-2 border-purple-500' : 'text-slate-500 hover:bg-slate-700/50'}`}
              >
                PENDING ({filteredDeals.filter(d => d?.status === 'PENDING_BROKERAGE').length})
              </button>
              <button 
                onClick={() => setActiveTab('approved')}
                className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'approved' ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500' : 'text-slate-500 hover:bg-slate-700/50'}`}
              >
                APPROVED ({filteredDeals.filter(d => d?.status === 'APPROVED_FINAL').length})
              </button>
              <button 
                onClick={() => setActiveTab('settled')}
                className={`flex-1 py-4 text-sm font-bold transition-all ${activeTab === 'settled' ? 'bg-emerald-600/20 text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-500 hover:bg-slate-700/50'}`}
              >
                PAID ({filteredDeals.filter(d => d?.status === 'SETTLED').length})
              </button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDeals
                .filter(d => {
                  if (activeTab === 'pending') return d?.status === 'PENDING_BROKERAGE';
                  if (activeTab === 'approved') return d?.status === 'APPROVED_FINAL';
                  if (activeTab === 'settled') return d?.status === 'SETTLED';
                  return false;
                })
                .map(deal => (
                  <DealCard 
                    key={deal.id || Math.random().toString()} 
                    deal={deal} 
                    role="brokerage_admin" 
                    onExecute={handleExecute}
                    onPush={handleSettle} // Reusing onPush for Settlement in the Approved tab
                    onRevision={handleOpenRevision}
                  />
                ))}
              {filteredDeals.filter(d => {
                if (activeTab === 'pending') return d?.status === 'PENDING_BROKERAGE';
                if (activeTab === 'approved') return d?.status === 'APPROVED_FINAL';
                if (activeTab === 'settled') return d?.status === 'SETTLED';
                return false;
              }).length === 0 && (
                <p className="text-center py-12 text-slate-500 text-sm italic">
                  {activeTab === 'pending' && "No deals awaiting review."}
                  {activeTab === 'approved' && "No approved deals ready for payout."}
                  {activeTab === 'settled' && "No settled transactions yet."}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isNodeOpen} onOpenChange={setIsNodeOpen}>
        <DialogContent className="sm:max-w-[425px] bg-slate-900 border-slate-800 text-slate-200">
          <DialogHeader><DialogTitle className="text-white">Configure Developer Node</DialogTitle></DialogHeader>
          <form onSubmit={saveNode} className="space-y-4 pt-4">
            <div className="space-y-2"><Label className="text-slate-400">Developer Name</Label><Input value={devName} onChange={e => setDevName(e.target.value)} required className="bg-slate-800 border-slate-700" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-slate-400">Gross Rate %</Label><Input type="number" step="0.1" value={grossRate} onChange={e => setGrossRate(e.target.value)} required className="bg-slate-800 border-slate-700" /></div>
              <div className="space-y-2"><Label className="text-slate-400">Agent Split %</Label><Input type="number" step="0.1" value={agentSplit} onChange={e => setAgentSplit(e.target.value)} required className="bg-slate-800 border-slate-700" /></div>
            </div>
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700">Initialize Node</Button>
          </form>
        </DialogContent>
      </Dialog>

      <RevisionModal 
        isOpen={isRevisionOpen}
        onClose={() => setIsRevisionOpen(false)}
        onSubmit={handleRevisionSubmit}
      />
    </div>
  );
}