import React from 'react';
import { Deal } from '../../types';
import { Button } from '../ui/button';
import { X, User, MapPin, DollarSign, PieChart, Maximize2, History, CheckCircle2, AlertCircle } from 'lucide-react';

interface DealReviewModalProps {
  deal: Deal;
  role?: string;
  isOpen: boolean;
  onClose: () => void;
  onPush?: (deal: Deal) => void | Promise<void>;
  onReturn?: (deal: Deal, reason?: string) => void | Promise<void>;
  onExecute?: (deal: Deal) => void | Promise<void>;
}

export function DealReviewModal({ deal, role, isOpen, onClose, onPush, onReturn, onExecute }: DealReviewModalProps) {
  const [isKickbackMode, setIsKickbackMode] = React.useState(false);
  const [kickbackReason, setKickbackReason] = React.useState('');
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  if (!isOpen || !deal) return null;

  const handleApprove = () => {
    if (onPush) onPush(deal);
    onClose();
  };

  const handleReturn = () => {
    if (isKickbackMode && kickbackReason.trim() && onReturn) {
      onReturn(deal, kickbackReason);
      setIsKickbackMode(false);
      setKickbackReason('');
      onClose();
    } else if (!isKickbackMode) {
      setIsKickbackMode(true);
    }
  };

  const handleCancelKickback = () => {
    setIsKickbackMode(false);
    setKickbackReason('');
  };

  const formatTimestamp = (ts: any) => {
    if (!ts) return '';
    if (typeof ts === 'string') return new Date(ts).toLocaleString();
    if (ts.toDate) return ts.toDate().toLocaleString();
    return new Date().toLocaleString();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="max-w-5xl w-full max-h-[90vh] mx-4 flex flex-col overflow-hidden rounded-2xl shadow-2xl bg-[#0f172a] border border-gray-700">

          {/* Header */}
          <div className="flex justify-between items-center px-6 py-4 border-b border-gray-700 bg-[#1e293b]/50">
            <h3 className="text-xl font-bold text-white tracking-tight">Audit Submission</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-full transition-colors text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Container */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-[0.8fr_1.2fr] overflow-y-auto md:overflow-hidden bg-[#0f172a]">

            {/* Left Column: The Evidence */}
            <div className="h-64 md:h-full flex flex-col border-b md:border-b-0 md:border-r border-gray-700">
              <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
                <div className="absolute top-4 left-4 z-10 flex gap-2">
                  <div className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-gray-600">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">Digital Evidence</span>
                  </div>
                  <div className="bg-emerald-500/20 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30">
                    <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400">Optimized</span>
                  </div>
                  {deal?.receiptUrl && !deal.receiptUrl.toLowerCase().includes('.pdf') && (
                    <div className="bg-blue-500/20 backdrop-blur-md px-3 py-1 rounded-full border border-blue-500/30">
                      <span className="text-[8px] font-black uppercase tracking-widest text-blue-400">Compressed</span>
                    </div>
                  )}
                </div>
                {deal?.receiptUrl ? (
                  <div className="w-full h-full flex flex-col relative group">
                    <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="sm" onClick={() => setIsFullscreen(true)} className="bg-slate-800 hover:bg-slate-700 text-white shadow-lg border border-slate-600 flex items-center gap-2">
                        <Maximize2 className="w-4 h-4" /> View Full Page
                      </Button>
                    </div>
                    {deal.receiptUrl.toLowerCase().includes('.pdf') ? (
                      <iframe 
                        src={`${deal.receiptUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                        className="w-full h-full border-0 bg-white" 
                        title="PDF Evidence"
                      />
                    ) : (
                      <img
                        src={deal.receiptUrl}
                        alt="Payment Evidence"
                        className="w-full h-auto object-contain"
                      />
                    )}
                  </div>
                ) : (
                  <div className="text-gray-500 italic text-sm">No evidence uploaded</div>
                )}
              </div>
            </div>

            {/* Right Column: Audit Metadata & Actions */}
            <div className="flex flex-col h-full bg-[#0f172a] overflow-hidden">
              <div className="flex-1 p-8 overflow-y-auto space-y-8 custom-scrollbar">

                {/* Primary Info */}
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Submitting Agent</p>
                        <p className="text-white text-lg font-medium">{deal.agentName || 'System Node'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Contract Price</p>
                      <p className="text-emerald-400 text-2xl font-black">₱{deal.totalContractPrice?.toLocaleString() || '0'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Project / Developer</p>
                      <p className="text-white text-base font-medium">{deal.developerName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Client Name</p>
                      <p className="text-white text-base font-medium">{deal.clientName || 'N/A'}</p>
                    </div>
                  </div>

                  {deal.financials && (
                    <div className="pt-6 border-t border-gray-800">
                      <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-4">Commission Split Matrix</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-[#1e293b]/50 rounded-xl border border-gray-800">
                          <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Agent</span>
                          <span className="text-sm font-bold text-white">₱{deal?.financials?.agentCut?.toLocaleString() || '0'}</span>
                        </div>
                        <div className="p-3 bg-[#1e293b]/50 rounded-xl border border-gray-800">
                          <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">House</span>
                          <span className="text-sm font-bold text-emerald-400">₱{deal?.financials?.houseCut?.toLocaleString() || '0'}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* History / Audit Trail Section */}
                <div className="pt-8 border-t border-gray-800">
                  <h4 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                    <History className="w-3 h-3 text-blue-400" />
                    Submission History
                  </h4>
                  
                  <div className="w-full">
                    {deal.auditTrail && deal.auditTrail.length > 0 ? (
                      <div className="relative space-y-6 before:absolute before:inset-0 before:ml-4 before:h-full before:w-0.5 before:bg-gray-800/50">
                        {deal.auditTrail.map((log: any, idx: number) => (
                          <div key={idx} className="relative flex gap-4 items-start">
                            <div className={`mt-0.5 z-10 flex items-center justify-center w-8 h-8 rounded-full border-4 border-[#0f172a] ${
                              log.action?.toLowerCase().includes('return') ? 'bg-red-500/20 text-red-500' : 
                              log.action?.toLowerCase().includes('approved') ? 'bg-emerald-500/20 text-emerald-500' : 
                              'bg-blue-500/20 text-blue-500'
                            }`}>
                              {log.action?.toLowerCase().includes('return') ? <AlertCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <p className="text-[10px] font-black text-white uppercase tracking-tighter truncate">{log.action}</p>
                                <span className="text-[9px] font-mono text-gray-500 shrink-0">{formatTimestamp(log.timestamp)}</span>
                              </div>
                              <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">By {log.role}</p>
                              {log.comment && (
                                <p className="text-[11px] text-gray-400 mt-2 bg-gray-800/30 p-2 rounded border border-gray-800/50 italic leading-relaxed">
                                  "{log.comment}"
                                </p>
                              )}
                            </div>
                          </div>
                        )).reverse()}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-600 italic text-xs">
                        No history records found.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fixed Footer: Approval Manifest */}
          {(role === 'manager' || role === 'director' || role === 'brokerage_admin') && (
            <div className="bg-[#1e293b] p-6 border-t border-gray-700 shrink-0 sticky bottom-0 sm:static sm:mt-auto z-30 shadow-[0_-8px_20px_rgba(0,0,0,0.4)]">
              <h4 className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                Approval Manifest
                <span className="text-[8px] px-1.5 py-0.5 bg-gray-700 rounded text-gray-500 font-mono">SECURE</span>
              </h4>
              
              {role === 'manager' && (
                <>
                  {deal.status === 'PENDING_MANAGER' ? (
                    <div className="flex flex-col gap-3">
                      {isKickbackMode ? (
                        <div className="space-y-3 animate-in slide-in-from-top-2">
                          <textarea 
                            className="w-full bg-slate-800 border border-red-500/50 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 focus:ring-1 focus:ring-red-500 outline-none"
                            placeholder="State the reason for return..."
                            rows={3}
                            value={kickbackReason}
                            onChange={e => setKickbackReason(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              onClick={handleCancelKickback}
                              className="w-1/3 text-slate-400 hover:text-white"
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleReturn}
                              disabled={!kickbackReason.trim()}
                              className="w-2/3 bg-red-600 hover:bg-red-700 text-white font-bold"
                            >
                              Confirm Return
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <Button 
                            onClick={handleReturn}
                            className="w-1/3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium py-6 text-xs"
                          >
                            Return for Re-Submit
                          </Button>
                          <Button 
                            onClick={handleApprove}
                            className="w-2/3 bg-[#10B981] hover:bg-[#059669] text-white font-bold py-6 text-sm transition-transform active:scale-[0.98]"
                          >
                            Sign & Approve as Manager
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : deal.managerSignedAt ? (
                    <div className="bg-emerald-500/10 text-emerald-400 font-mono text-sm p-4 border border-emerald-500/20 rounded-lg">
                      [VERIFIED BY MANAGER] | Timestamp: {formatTimestamp(deal.managerSignedAt)}
                    </div>
                  ) : null}
                </>
              )}

              {role === 'director' && (
                <>
                  {deal.status === 'PENDING_DIRECTOR' ? (
                    <div className="flex flex-col gap-3">
                      {isKickbackMode ? (
                        <div className="space-y-3 animate-in slide-in-from-top-2">
                          <textarea 
                            className="w-full bg-slate-800 border border-red-500/50 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 focus:ring-1 focus:ring-red-500 outline-none"
                            placeholder="State the reason for return..."
                            rows={3}
                            value={kickbackReason}
                            onChange={e => setKickbackReason(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              onClick={handleCancelKickback}
                              className="w-1/3 text-slate-400 hover:text-white"
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleReturn}
                              disabled={!kickbackReason.trim()}
                              className="w-2/3 bg-red-600 hover:bg-red-700 text-white font-bold"
                            >
                              Confirm Return
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <Button 
                            onClick={handleReturn}
                            className="w-1/3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium py-6 text-xs"
                          >
                            Return for Re-Submit
                          </Button>
                          <Button 
                            onClick={handleApprove}
                            className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-6 text-sm transition-transform active:scale-[0.98]"
                          >
                            Sign & Approve as Director
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : deal.directorSignedAt ? (
                    <div className="bg-blue-500/10 text-blue-400 font-mono text-sm p-4 border border-blue-500/20 rounded-lg">
                      [VERIFIED BY DIRECTOR] | Timestamp: {formatTimestamp(deal.directorSignedAt)}
                    </div>
                  ) : null}
                </>
              )}

              {role === 'brokerage_admin' && (
                <>
                  {deal.status === 'APPROVED_FINAL' ? (
                    <div className="flex flex-col gap-3">
                      {isKickbackMode ? (
                        <div className="space-y-3 animate-in slide-in-from-top-2">
                          <textarea 
                            className="w-full bg-slate-800 border border-red-500/50 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 focus:ring-1 focus:ring-red-500 outline-none"
                            placeholder="State the reason for correction..."
                            rows={3}
                            value={kickbackReason}
                            onChange={e => setKickbackReason(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              onClick={handleCancelKickback}
                              className="w-1/3 text-slate-400 hover:text-white"
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={handleReturn}
                              disabled={!kickbackReason.trim()}
                              className="w-2/3 bg-red-600 hover:bg-red-700 text-white font-bold"
                            >
                              Confirm Return
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="bg-purple-500/10 text-purple-400 font-mono text-sm p-4 border border-purple-500/20 rounded-lg mb-2">
                            [FINALIZED BY ADMIN]
                          </div>
                          <Button 
                            variant="ghost" 
                            onClick={handleReturn}
                            className="text-slate-500 hover:text-red-400 text-xs flex items-center gap-2"
                          >
                            <AlertCircle className="w-3 h-3" /> Return to Agent for correction
                          </Button>
                        </>
                      )}
                    </div>
                  ) : (
                    deal.status === 'PENDING_BROKERAGE' && (
                      <div className="flex flex-col gap-3">
                        {isKickbackMode ? (
                          <div className="space-y-3 animate-in slide-in-from-top-2">
                            <textarea 
                              className="w-full bg-slate-800 border border-red-500/50 rounded-lg p-3 text-sm text-white placeholder:text-slate-500 focus:ring-1 focus:ring-red-500 outline-none"
                              placeholder="State the reason for return..."
                              rows={3}
                              value={kickbackReason}
                              onChange={e => setKickbackReason(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <Button 
                                variant="ghost" 
                                onClick={handleCancelKickback}
                                className="w-1/3 text-slate-400 hover:text-white"
                              >
                                Cancel
                              </Button>
                              <Button 
                                onClick={handleReturn}
                                disabled={!kickbackReason.trim()}
                                className="w-2/3 bg-red-600 hover:bg-red-700 text-white font-bold"
                              >
                                Confirm Return
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex gap-3">
                            <Button 
                              onClick={handleReturn}
                              className="w-1/3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium py-6 text-xs"
                            >
                              Return for Re-Submit
                            </Button>
                            <Button 
                              onClick={() => { if (onExecute) onExecute(deal); onClose(); }}
                              className="w-2/3 bg-purple-600 hover:bg-purple-700 text-white font-bold py-6 text-sm transition-transform active:scale-[0.98]"
                            >
                              Final Execute
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Fullscreen Document Viewer Modal */}
      {isFullscreen && deal?.receiptUrl && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex flex-col animate-in zoom-in-95 duration-200">
          <div className="flex justify-between items-center p-4 bg-black/50 border-b border-gray-800 absolute top-0 w-full z-10">
            <h3 className="text-white font-bold uppercase tracking-widest text-sm">Document Viewer</h3>
            <Button variant="ghost" onClick={() => setIsFullscreen(false)} className="text-gray-400 hover:text-white hover:bg-gray-800 rounded-full h-10 w-10 p-0">
              <X className="w-6 h-6" />
            </Button>
          </div>
          <div className="flex-1 w-full h-full flex items-center justify-center pt-16 pb-4 px-4">
            {deal.receiptUrl.toLowerCase().includes('.pdf') ? (
              <iframe 
                src={`${deal.receiptUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                className="w-full h-full max-w-6xl border border-gray-800 rounded-xl bg-white shadow-2xl" 
                title="PDF Evidence Fullscreen"
              />
            ) : (
              <img
                src={deal.receiptUrl}
                alt="Payment Evidence Fullscreen"
                className="max-w-6xl max-h-full object-contain rounded-xl shadow-2xl"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
