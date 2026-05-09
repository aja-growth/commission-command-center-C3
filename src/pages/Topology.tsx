import React, { useState } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { CloudUpload, Download, Database, GitBranch, Shield, Key } from 'lucide-react';

export default function Topology() {
  const [isPreviewActive, setIsPreviewActive] = useState(true);

  const mockActiveGrid = [
    { id: 1, name: 'Jennie Smith', email: 'jennie@example.com', role: 'manager', upline: 'None' },
    { id: 2, name: 'Bob Jones', email: 'bob@example.com', role: 'agent', upline: 'jennie@example.com' }
  ];

  const mockPreviewData = [
    { id: 1, name: 'Alice Wong', email: 'alice@example.com', role: 'director', upline: 'None' },
    { id: 2, name: 'Charlie Davis', email: 'charlie@example.com', role: 'agent', upline: 'alice@example.com' }
  ];

  const RoleBadge = ({ role }: { role: string }) => {
    switch (role) {
      case 'director':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]">Director</span>;
      case 'manager':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-500/20 text-orange-300 border border-orange-500/30 shadow-[0_0_10px_rgba(249,115,22,0.2)]">Manager</span>;
      case 'agent':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.2)]">Agent</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-500/20 text-slate-300 border border-slate-500/30">Unknown</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-6 pt-2 font-sans -m-4 sm:-m-8">
      <div className="max-w-6xl mx-auto space-y-8 pt-8">
        
        {/* Header */}
        <div className="flex flex-col mb-8">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 flex items-center">
            <Key className="w-3 h-3 mr-2" />
            SECURE INFRASTRUCTURE &gt; TOPOLOGY
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Sales Network Topology</h2>
          <p className="text-slate-400 mt-2 text-sm">Manage cryptographic upline routing and revenue hierarchies.</p>
        </div>

        {/* Ingestion Engine */}
        <div className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden glass">
          <div className="p-1 border-b border-slate-800/50 bg-slate-900/50"></div>
          <div className="p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
              <div className="w-full border-2 border-dashed border-slate-700 hover:border-blue-500 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:bg-slate-800/30 transition-all duration-300 rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer group">
                <div className="p-4 bg-slate-800/50 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-blue-500/20 group-hover:text-blue-400">
                  <Database className="w-8 h-8 text-slate-400 group-hover:text-blue-400" />
                </div>
                <h3 className="text-white font-bold text-lg mb-1 group-hover:text-blue-300 transition-colors">Drag & Drop Hierarchy Payload (CSV)</h3>
                <p className="text-slate-500 text-sm">Required vectors: Name, Email, Role, UplineEmail.</p>
              </div>
              <div className="shrink-0 flex items-center">
                <Button variant="outline" className="bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                  <Download className="w-4 h-4 mr-2" /> Download Data Schema
                </Button>
              </div>
            </div>

            {/* Data Matrix Preview (Conditional) */}
            {isPreviewActive && (
              <div className="mt-6 animation-fade-in">
                <div className="flex items-center mb-4">
                  <Shield className="w-4 h-4 text-emerald-400 mr-2" />
                  <h4 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Payload Validation Matrix</h4>
                </div>
                <div className="border border-slate-800 bg-slate-900/50 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-sm text-slate-400">
                    <thead className="text-[10px] uppercase bg-slate-900 text-slate-500 border-b border-slate-800 font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4">OPERATOR NAME</th>
                        <th className="px-6 py-4">ENCRYPTED IDENTIFIER (Email)</th>
                        <th className="px-6 py-4">CLEARANCE LEVEL</th>
                        <th className="px-6 py-4">UPLINE VECTOR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {mockPreviewData.map(row => (
                        <tr key={row.id} className="hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-200">{row.name}</td>
                          <td className="px-6 py-4 font-mono text-xs text-slate-500">{row.email}</td>
                          <td className="px-6 py-4"><RoleBadge role={row.role} /></td>
                          <td className="px-6 py-4">
                            <div className="flex items-center font-mono text-xs text-slate-400">
                              <GitBranch className="w-3 h-3 text-slate-600 mr-2 shrink-0" /> {row.upline}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-4 border-t border-slate-800 bg-slate-900/30">
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-6 text-sm uppercase tracking-widest border-0 shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all hover:shadow-[0_0_30px_rgba(79,70,229,0.5)]">
                      Initialize Topography & Mint UIDs
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Master Topology Grid */}
        <div className="bg-white/5 backdrop-blur-md border border-slate-800 rounded-xl overflow-hidden glass">
          <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h3 className="text-lg font-bold text-white flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] mr-3"></span>
              Active Topology Grid
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="text-[10px] uppercase bg-slate-900 text-slate-500 border-b border-slate-800 font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4">OPERATOR</th>
                  <th className="px-6 py-4">CONTACT</th>
                  <th className="px-6 py-4">ROLE</th>
                  <th className="px-6 py-4">UPLINE ROUTING</th>
                  <th className="px-6 py-4 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {mockActiveGrid.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/50 transition-colors group">
                    <td className="px-6 py-5 font-medium text-slate-200">{row.name}</td>
                    <td className="px-6 py-5 font-mono text-xs text-slate-500">{row.email}</td>
                    <td className="px-6 py-5"><RoleBadge role={row.role} /></td>
                    <td className="px-6 py-5">
                      <div className="flex items-center text-xs font-mono">
                        {row.upline === 'None' ? (
                          <span className="text-slate-600">-- ROOT NODE --</span>
                        ) : (
                          <>
                            <div className="w-4 h-4 border-l border-b border-slate-600 rounded-bl mr-2 relative -top-2"></div>
                            <span className="text-blue-400 group-hover:text-blue-300 transition-colors">{row.upline}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Button variant="ghost" size="sm" className="text-slate-500 hover:text-white hover:bg-slate-700">Manage</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
