import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, updateDoc, doc, increment, serverTimestamp } from 'firebase/firestore';
import { Deal, DealStatus } from '../types';
import { DealCard } from '../components/Deals/DealCard';
import { RevisionModal } from '../components/Deals/RevisionModal';

export default function ManagerPortal() {
  const { userProfile } = useAuth();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);

  useEffect(() => {
    if (!userProfile?.uid) return;

    // Managers see deals assigned to them to review, or ones they've already signed
    const q = query(
      collection(db, 'deals'),
      where('managerUid', '==', userProfile.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      try {
        const dealList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Deal[];
        setDeals(dealList);
      } catch (error) {
        console.error("Pipeline sync error:", error);
      } finally {
        setLoading(false);
      }
    });

    setTimeout(() => setLoading(false), 3000);

    return () => unsubscribe();
  }, [userProfile]);

  const handlePush = async (deal: Deal) => {
    try {
      await updateDoc(doc(db, 'deals', deal.id), {
        status: 'PENDING_DIRECTOR' as DealStatus,
        currentHandlerRole: 'director',
        auditTrail: [
          ...(deal?.auditTrail || []),
          {
            action: 'Verified & Pushed',
            role: 'manager',
            timestamp: new Date(),
            comment: 'Deal verified at manager level. Pushing to Director.'
          }
        ],
        managerSignedAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error pushing deal:", error);
    }
  };

  const handleOpenRevision = async (deal: Deal, reason?: string) => {
    if (reason) {
      // Direct kickback from DealReviewModal
      try {
        await updateDoc(doc(db, 'deals', deal.id), {
          status: 'action_required' as DealStatus,
          currentHandlerRole: 'agent',
          kickbackReason: reason,
          kickbackCount: increment(1),
          auditTrail: [
            ...(deal?.auditTrail || []),
            {
              action: 'Kickback Requested',
              role: 'manager',
              timestamp: new Date(),
              comment: reason
            }
          ]
        });
      } catch (error) {
        console.error("Error executing kickback:", error);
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
          ...(selectedDeal?.auditTrail || []),
          {
            action: 'Kickback Requested',
            role: 'manager',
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

  // Managers see deals assigned to them to review, or ones they've already signed
  // "Pending" now includes deals they kicked back (monitoring)
  const pendingDeals = deduplicateDeals(deals.filter(d => 
    d?.status === 'PENDING_MANAGER' || d?.status === 'action_required'
  ));
  
  // "Approved" includes everything that has passed their level
  const approvedDeals = deduplicateDeals(deals.filter(d => 
    !!d?.managerSignedAt || ['PENDING_DIRECTOR', 'PENDING_BROKERAGE', 'APPROVED_FINAL', 'SETTLED'].includes(d?.status)
  ));

  return (
    <div className="min-h-screen bg-[#0F172A] font-sans text-slate-200 -m-4 sm:-m-8 p-8">
      <div className="max-w-[1400px] mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Manager Pipeline</h1>
          <p className="text-slate-400 mt-1">Verify and push deals for your unit to the next level.</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-500 italic">Accessing pipeline...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Pending Column */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white mb-4 border-b border-slate-700 pb-2">Pending Review</h2>
              {pendingDeals.map((deal) => {
                if (!deal?.id) return (
                  <div key={Math.random()} className="p-4 border border-red-500/20 bg-red-500/5 rounded-xl">
                    <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Corrupted Deal Data</p>
                    <p className="text-xs text-slate-500 mt-1 italic">Quarantined system node.</p>
                  </div>
                );
                return (
                  <DealCard 
                    key={deal.id} 
                    deal={deal} 
                    role="manager" 
                    onPush={handlePush}
                    onRevision={handleOpenRevision}
                  />
                );
              })}
              {pendingDeals.length === 0 && (
                <div className="bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl py-12 text-center">
                  <p className="text-slate-500 font-medium italic">Your queue is empty. Good job!</p>
                </div>
              )}
            </div>

            {/* Approved Column */}
            <div className="space-y-4 opacity-75 hover:opacity-100 transition-opacity">
              <h2 className="text-xl font-bold text-emerald-400 mb-4 border-b border-slate-700 pb-2">Approved</h2>
              {approvedDeals.map((deal) => {
                if (!deal?.id) return null;
                return (
                  <DealCard 
                    key={deal.id} 
                    deal={deal} 
                    role="manager" 
                    onPush={handlePush}
                    onRevision={handleOpenRevision}
                  />
                );
              })}
              {approvedDeals.length === 0 && (
                <div className="bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl py-12 text-center">
                  <p className="text-slate-500 font-medium italic">No approved deals yet.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <RevisionModal 
        isOpen={isRevisionOpen}
        onClose={() => setIsRevisionOpen(false)}
        onSubmit={handleRevisionSubmit}
      />
    </div>
  );
}
