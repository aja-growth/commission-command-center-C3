import React from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface PipelineFilterBarProps {
  onFilterChange: (filters: any) => void;
  role: string;
  developers: string[];
}

export function PipelineFilterBar({ onFilterChange, role, developers }: PipelineFilterBarProps) {
  const [search, setSearch] = React.useState('');
  const [developer, setDeveloper] = React.useState('all');
  const [sortBy, setSortBy] = React.useState('newest');
  
  // Advanced filters for Admin
  const [selectedDirector, setSelectedDirector] = React.useState('all');
  const [selectedManager, setSelectedManager] = React.useState('all');

  const isAdmin = role === 'brokerage_admin' || role === 'super_admin';

  const updateFilters = () => {
    onFilterChange({
      search,
      developer,
      sortBy,
      selectedDirector,
      selectedManager
    });
  };

  React.useEffect(() => {
    updateFilters();
  }, [search, developer, sortBy, selectedDirector, selectedManager]);

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 sm:p-6 mb-8 backdrop-blur-sm shadow-xl">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search by Agent */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Search Pipeline</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Search agent name..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-slate-900/50 border-slate-700 pl-10 h-11 text-sm text-white"
            />
          </div>
        </div>

        {/* Developer Filter */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Filter by Project</label>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select 
              value={developer}
              onChange={(e) => setDeveloper(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-md pl-10 pr-4 h-11 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="all">All Developers</option>
              {developers.map(dev => (
                <option key={dev} value={dev}>{dev}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort By */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Sort Hierarchy</label>
          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 rounded-md pl-10 pr-4 h-11 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="value">Top Earners (Value)</option>
            </select>
          </div>
        </div>

        {/* Advanced Filters (Admin Only) */}
        {isAdmin && (
          <div className="space-y-2 md:col-span-2 lg:col-span-1">
            <label className="text-[10px] font-bold text-amber-500 uppercase tracking-widest ml-1">Admin Audit Control</label>
            <div className="grid grid-cols-1 gap-2">
              <select 
                value={selectedDirector}
                onChange={(e) => setSelectedDirector(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-md px-4 h-11 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="all">Global (All Directors)</option>
                {/* Dynamically populated in production */}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
