import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ChevronLeft, AlertTriangle, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { Deal, DealStatus, DeveloperNode } from '../types';
import { format } from 'date-fns';

export default function ApprovalPipeline() {
  const [activeTab, setActiveTab] = useState('Pending');
  const [deals, setDeals] = useState<Deal[]>([]);
  const [nodes, setNodes] = useState<DeveloperNode[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  useEffect(() => {
    if (!userProfile?.brokerageId) return;

    // Fetch Deals
    const q = query(
      collection(db, 'deals'),
      where('brokerageId', '==', userProfile.brokerageId)
    );

    const unSubDeals = onSnapshot(q, (snap) => {
      const results = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Deal[];
      setDeals(deduplicateDeals(results));
      setLoading(false);
    });

    // Fetch Developer Nodes for calculation
    const nRef = collection(db, 'developerNodes');
    const qNodes = query(nRef, where('brokerageId', '==', userProfile.brokerageId));
    const unSubNodes = onSnapshot(qNodes, (snap) => {
      const results = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as DeveloperNode[];
      setNodes(results);
    });

    return () => {
      unSubDeals();
      unSubNodes();
    };
  }, [userProfile]);

  // Smart Merge Logic (Same as Dashboard)
  const deduplicateDeals = (dealList: Deal[]) => {
    const dealMap = new Map<string, Deal>();
    
    dealList.forEach(deal => {
      const key = `${deal.clientName || 'unnamed'}-${deal.developerNodeId}`;
      const existing = dealMap.get(key);
      
      if (!existing || (deal.createdAt?.seconds || 0) > (existing.createdAt?.seconds || 0)) {
        if (existing) {
          const mergedHistory = [...(deal.auditTrail || []), ...(existing.auditTrail || [])]
            .sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds);
          dealMap.set(key, { ...deal, auditTrail: mergedHistory });
        } else {
          dealMap.set(key, deal);
        }
      } else {
        const mergedHistory = [...(existing.auditTrail || []), ...(deal.auditTrail || [])]
          .sort((a, b) => b.timestamp?.seconds - a.timestamp?.seconds);
        dealMap.set(key, { ...existing, auditTrail: mergedHistory });
      }
    });

    return Array.from(dealMap.values());
  };

  const handleApproveAndCalculate = async (deal: Deal) => {
    const node = nodes.find(n => n.id === deal.developerNodeId);
    if (!node) {
      alert("Developer node configuration not found for this deal.");
      return;
    }

    const tcp = deal.totalContractPrice;
    const grossRate = node.grossRate / 100;
    const grossComm = tcp * grossRate;

    // Calculate Splits
    const agentAmt = grossComm * (node.agentSplit / 100);
    const managerAmt = grossComm * (node.managerSplit / 100);
    const directorAmt = grossComm * (node.directorSplit / 100);
    const houseAmt = grossComm - (agentAmt + managerAmt + directorAmt);

    try {
      await updateDoc(doc(db, 'deals', deal.id), {
        status: 'APPROVED_FINAL' as DealStatus,
        financials: {
          agentCut: agentAmt,
          managerCut: managerAmt,
          directorCut: directorAmt,
          houseCut: houseAmt
        },
        grossCommission: grossComm,
        auditTrail: [
          ...(deal.auditTrail || []),
          {
            action: 'Approved & Calculated',
            role: 'brokerage_admin',
            timestamp: new Date(),
            comment: `Commission calculated: Gross ${grossRate*100}%. Agent ${node.agentSplit}%, Mgr ${node.managerSplit}%, Dir ${node.directorSplit}%.`
          }
        ]
      });
    } catch (error) {
      console.error("Error calculating commission:", error);
    }
  };

  const handleMarkAsPaid = async (deal: Deal) => {
    try {
      await updateDoc(doc(db, 'deals', deal.id), {
        status: 'SETTLED' as DealStatus,
        auditTrail: [
          ...(deal.auditTrail || []),
          {
            action: 'Commission Released',
            role: 'brokerage_admin',
            timestamp: new Date(),
            comment: 'Commission marked as paid and settled.'
          }
        ]
      });
    } catch (error) {
      console.error("Error settling deal:", error);
    }
  };

  const isVisible = (target: 'agent' | 'manager' | 'director' | 'house') => {
    const role = userProfile?.role;
    if (role === 'brokerage_admin' || role === 'super_admin') return true;
    if (target === 'agent') return true;
    if (role === 'manager' && target === 'manager') return true;
    if (role === 'director' && (target === 'manager' || target === 'director')) return true;
    return false;
  };

  const filteredDeals = deals.filter(d => {
    if (activeTab === 'Pending') return d.status === 'PENDING_BROKERAGE';
    if (activeTab === 'Approved') return d.status === 'APPROVED_FINAL';
    if (activeTab === 'Paid') return d.status === 'SETTLED';
    return false;
  });

  const formatCurrency = (amt: number = 0) => {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amt);
  };

  const formatTimestamp = (ts: any) => {
    if (!ts) return '---';
    const date = ts instanceof Timestamp ? ts.toDate() : new Date(ts);
    return format(date, 'yyyy-MM-dd');
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading Pipeline Data...</div>;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-200 p-6 pt-2 font-sans -m-4 sm:-m-8">
      <div className="max-w-7xl mx-auto space-y-8 pt-8">
        
        {/* Navigation & Header */}
        <div className="flex flex-col space-y-4 px-2">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center text-sm text-slate-400 hover:text-white transition-colors w-fit"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Approval Pipeline</h2>
              <p className="text-slate-400 mt-2 text-sm">Calculate commissions and manage deal progression.</p>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-6 border-b border-slate-800 px-2">
          {['Pending', 'Approved', 'Paid'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 px-2 text-sm transition-colors relative ${
                activeTab === tab
                  ? 'text-white font-bold'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {tab} Deals ({deals.filter(d => {
                if (tab === 'Pending') return d.status === 'PENDING_BROKERAGE';
                if (tab === 'Approved') return d.status === 'APPROVED_FINAL';
                if (tab === 'Paid') return d.status === 'SETTLED';
                return false;
              }).length})
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Conditional Data Tables */}
        <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden shadow-2xl mx-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400 min-w-[1000px]">
              <thead className="text-[10px] uppercase bg-slate-900/80 text-slate-500 border-b border-slate-800 font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-5">Date</th>
                  <th className="px-6 py-5">Agent</th>
                  <th className="px-6 py-5">Total Amount</th>
                  
                  {activeTab !== 'Pending' && (
                    <>
                      {isVisible('agent') && <th className="px-6 py-5 text-emerald-500/80">Agent Cut</th>}
                      {isVisible('manager') && <th className="px-6 py-5 text-blue-500/80">Mgr Cut</th>}
                      {isVisible('director') && <th className="px-6 py-5 text-purple-500/80">Dir Cut</th>}
                      {isVisible('house') && <th className="px-6 py-5 text-white/80">House</th>}
                    </>
                  )}
                  
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredDeals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-6 font-mono text-xs text-slate-500">{formatTimestamp(deal.createdAt)}</td>
                    <td className="px-6 py-6 font-medium text-slate-200">
                      <div className="flex flex-col">
                        <span>{deal.agentName}</span>
                        <span className="text-[10px] text-slate-500 font-normal">{deal.developerName} | {deal.clientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-6 font-mono font-bold text-white text-base">
                      {formatCurrency(deal.totalContractPrice)}
                    </td>
                    
                    {activeTab !== 'Pending' && (
                      <>
                        {isVisible('agent') && (
                          <td className="px-6 py-6 font-mono font-bold text-emerald-400">
                            {formatCurrency(deal.financials?.agentCut)}
                          </td>
                        )}
                        {isVisible('manager') && (
                          <td className="px-6 py-6 font-mono font-bold text-blue-400">
                            {formatCurrency(deal.financials?.managerCut)}
                          </td>
                        )}
                        {isVisible('director') && (
                          <td className="px-6 py-6 font-mono font-bold text-purple-400">
                            {formatCurrency(deal.financials?.directorCut)}
                          </td>
                        )}
                        {isVisible('house') && (
                          <td className="px-6 py-6 font-mono font-bold text-slate-100">
                            {formatCurrency(deal.financials?.houseCut)}
                          </td>
                        )}
                      </>
                    )}
                    
                    <td className="px-6 py-6 text-right">
                      {activeTab === 'Pending' && (userProfile?.role === 'brokerage_admin' || userProfile?.role === 'super_admin') && (
                        <Button 
                          onClick={() => handleApproveAndCalculate(deal)}
                          className="bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 shadow-lg px-6"
                        >
                          Approve & Calculate
                        </Button>
                      )}
                      
                      {activeTab === 'Approved' && (userProfile?.role === 'brokerage_admin' || userProfile?.role === 'super_admin') && (
                        <Button 
                          onClick={() => handleMarkAsPaid(deal)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-900/20 px-8"
                        >
                          Mark as Paid
                        </Button>
                      )}

                      {activeTab === 'Paid' && (
                        <div className="flex items-center justify-end text-emerald-400 font-bold tracking-tight bg-emerald-500/10 py-2 px-4 rounded-full w-fit ml-auto border border-emerald-500/20">
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          Settled
                        </div>
                      )}

                      {/* If role is not admin, show status badge instead of buttons */}
                      {activeTab !== 'Paid' && userProfile?.role !== 'brokerage_admin' && userProfile?.role !== 'super_admin' && (
                        <div className="text-slate-500 italic text-xs">
                          Waiting for Admin
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredDeals.length === 0 && (
              <div className="p-20 text-center flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center">
                  <MoreHorizontal className="text-slate-600" />
                </div>
                <div className="text-slate-500 font-medium">
                  No {activeTab.toLowerCase()} deals currently in queue.
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
