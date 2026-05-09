import React from 'react';
import { DealStatus } from '../../types';
import { Check } from 'lucide-react';

interface VisualPipelineProps {
  status: DealStatus | string;
  showLabels?: boolean;
}

export function VisualPipeline({ status }: VisualPipelineProps) {
  const normalizedStatus = (status || '').toLowerCase();
  
  const nodes = [
    { id: 'agent', label: 'AGENT', isGreen: true },
    { id: 'manager', label: 'MANAGER', isGreen: ['pending_director', 'pending_brokerage', 'approved_final', 'paid', 'settled'].includes(normalizedStatus) },
    { id: 'director', label: 'DIRECTOR', isGreen: ['pending_brokerage', 'approved_final', 'paid', 'settled'].includes(normalizedStatus) },
    { id: 'brokerage', label: 'BROKERAGE', isGreen: ['approved_final', 'paid', 'settled'].includes(normalizedStatus) },
    { id: 'paid', label: ['paid', 'settled'].includes(normalizedStatus) ? 'PAYMENT RELEASED' : 'PENDING', isGreen: ['paid', 'settled'].includes(normalizedStatus) }
  ];

  return (
    <div className="relative w-full mt-8 mb-4 px-2">
      {/* Connector Lines */}
      <div className="absolute top-[15px] left-[10%] right-[10%] h-[2px] flex z-0 bg-slate-800">
        {[0, 1, 2, 3].map((i) => {
          const isLineGreen = nodes[i].isGreen && nodes[i + 1].isGreen;
          return (
            <div
              key={`line-${i}`}
              className={`h-full flex-1 transition-all duration-500 ${isLineGreen ? 'bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-transparent'}`}
            />
          );
        })}
      </div>
      
      <div className="flex justify-between items-start w-full relative z-10">
        {nodes.map((node) => (
          <div key={node.id} className="flex flex-col items-center flex-1">
            {/* Circular Node */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-4 border-[#0f172a] transition-colors duration-500 ${node.isGreen ? 'bg-[#10B981]' : 'bg-slate-800'}`}>
              {node.isGreen && <Check className="w-4 h-4 text-[#0f172a] stroke-[3px]" />}
            </div>
            
            {/* THE ROLE LABEL - Forced directly below */}
            <span className={`text-[10px] font-black mt-3 text-center leading-tight uppercase tracking-tighter w-full px-1 ${node.isGreen ? 'text-[#10B981]' : 'text-slate-600'}`}>
              {node.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
