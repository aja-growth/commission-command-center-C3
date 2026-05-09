import React from 'react';
import { Deal, DealStatus } from '../../types';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { User, ArrowRight, AlertCircle, Clock, Eye, Activity, MoreVertical } from 'lucide-react';
import { DealReviewModal } from './DealReviewModal';
import { VisualPipeline } from './VisualPipeline';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface DealCardProps {
  deal: Deal;
  key?: React.Key | string | number;
  role?: string;
  onExecute?: (deal: any) => void | Promise<void>;
  onRevision?: (deal: any, reason?: string) => void | Promise<void>;
  onPush?: (deal: any) => void | Promise<void>;
  onReturn?: (deal: any, reason?: string) => void | Promise<void>;
  onResubmit?: (deal: Deal) => void;
}

export function DealCard({ deal, role, onPush, onRevision, onExecute, onResubmit, onReturn }: DealCardProps) {
  const [isReviewOpen, setIsReviewOpen] = React.useState(false);
  const [hasViewed, setHasViewed] = React.useState(false);

  const handleOpenReview = () => {
    setIsReviewOpen(true);
  };

  const getStatusConfig = (status: DealStatus) => {
    switch (status) {
      case 'PENDING_MANAGER':
        return { label: 'Waiting on Manager', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' };
      case 'PENDING_DIRECTOR':
        return { label: 'Waiting on Director', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' };
      case 'PENDING_BROKERAGE':
        return { label: 'Waiting on Admin', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' };
      case 'action_required':
        return { label: 'Revision Required', color: 'bg-red-500/10 text-red-500 border-red-500/20' };
      case 'APPROVED_FINAL':
        return { label: 'House Approved', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' };
      case 'SETTLED':
        return { label: 'Settled / Paid', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' };
      default:
        return { label: status, color: 'bg-slate-500/10 text-slate-500 border-slate-500/20' };
    }
  };

  const statusConfig = getStatusConfig(deal.status);

  return (
    <Card className="bg-slate-800 border-slate-700 overflow-hidden hover:border-slate-600 transition-all shadow-lg">
      <CardContent className="p-0">
        {/* Status Header */}
        <div className={`px-4 py-2 border-b border-slate-700/50 flex justify-between items-center ${statusConfig.color}`}>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3" />
              <span className="text-[10px] font-black uppercase tracking-widest">{statusConfig.label}</span>
            </div>
            <span className="text-[10px] font-mono opacity-50">#{deal?.id?.slice(-6) || '---'}</span>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-6 w-6 p-0 text-current hover:bg-white/10 transition-colors">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-slate-800 border-slate-700 text-slate-200 shadow-2xl">
              <DropdownMenuItem onClick={handleOpenReview} className="cursor-pointer focus:bg-slate-700">
                <Eye className="w-4 h-4 mr-2" /> View Details & History
              </DropdownMenuItem>
              {deal.status === 'action_required' && onResubmit && (
                <DropdownMenuItem onClick={() => onResubmit(deal)} className="cursor-pointer focus:bg-slate-700 text-emerald-400">
                  <Activity className="w-4 h-4 mr-2" /> Resubmit Deal
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="p-4 space-y-4">
          {/* Main Info */}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h3 className="text-white font-bold text-lg">{deal.agentName || 'Agent Deal'}</h3>
              <div className="flex items-center gap-2 text-slate-400 text-xs">
                <User className="w-3 h-3" />
                <span>{deal?.agentUid?.slice(0, 8) || 'Unknown'}...</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Gross Value</p>
              <p className="text-xl font-black text-white">₱{deal?.totalContractPrice?.toLocaleString() || '0'}</p>
            </div>
          </div>

          {/* Project */}
          <div className="py-3 border-y border-slate-700/30">
            <div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Developer / Project</p>
              <p className="text-xs font-bold text-blue-400">{deal?.developerName || 'N/A'}</p>
            </div>
          </div>

          {/* Visual Pipeline - Now Live for All Roles */}
          <div className="py-2 border-y border-slate-700/30">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-3 h-3 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pipeline Status</span>
            </div>
            <VisualPipeline status={deal.status} />
          </div>

          {/* Revision Box if applicable */}
          {deal.status === 'action_required' && deal.kickbackReason && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex gap-3 items-start animate-pulse">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-1">Reason for Return</p>
                <p className="text-xs text-slate-300 leading-relaxed italic">"{deal.kickbackReason}"</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            {role === 'agent' && deal.status === 'action_required' && (
              <Button 
                onClick={() => onResubmit?.(deal)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                Resubmit Deal
              </Button>
            )}

            {role === 'manager' && deal.status === 'PENDING_MANAGER' && (
              <div className="flex flex-col w-full gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleOpenReview}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> [ View Submission ]
                </Button>
              </div>
            )}

            {role === 'director' && deal.status === 'PENDING_DIRECTOR' && (
              <div className="flex flex-col w-full gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleOpenReview}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> [ View Submission ]
                </Button>
              </div>
            )}

            {role === 'brokerage_admin' && deal.status === 'PENDING_BROKERAGE' && (
              <div className="flex flex-col w-full gap-3">
                <Button 
                  variant="secondary" 
                  onClick={handleOpenReview}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> [ View Submission ]
                </Button>
              </div>
            )}
            
            {role === 'brokerage_admin' && deal.status === 'APPROVED_FINAL' && (
              <div className="flex flex-col w-full gap-3">
                <Button 
                  onClick={() => onPush?.(deal)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4" /> Release Payment
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={handleOpenReview}
                  className="w-full text-slate-400 hover:text-white text-xs"
                >
                  View Details
                </Button>
              </div>
            )}

            {role === 'brokerage_admin' && deal.status === 'SETTLED' && (
              <div className="flex flex-col w-full gap-3">
                <Button 
                  variant="outline"
                  onClick={handleOpenReview}
                  className="w-full border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10 font-bold flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> View Voucher
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <DealReviewModal 
        deal={deal}
        role={role}
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        onPush={onPush}
        onExecute={onExecute}
        onReturn={(deal, reason) => {
          if (onReturn) return onReturn(deal, reason);
          if (onRevision) return onRevision(deal, reason);
        }}
      />
    </Card>
  );
}
