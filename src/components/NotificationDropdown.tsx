import React, { useState, useRef, useEffect } from 'react';
import { Bell, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

export function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* The Trigger (Announcement Button) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-10 rounded-md flex items-center px-4 font-bold text-sm text-white shadow-sm transition-colors focus:outline-none w-full"
        style={{ backgroundColor: 'var(--color-secondary, #2563EB)' }}
      >
        <Bell className="w-4 h-4 mr-2" />
        ANNOUNCEMENT
        {/* Notification badge */}
        <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white relative">
          3
          <span className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75"></span>
        </span>
      </button>

      {/* The Dropdown Panel (The Flyout) */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 rounded-xl border border-slate-700 bg-slate-900/90 backdrop-blur-md shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 p-4">
            <h3 className="font-bold text-white">Command Alerts</h3>
            <button className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              Mark all as read
            </button>
          </div>

          {/* The Notification List */}
          <div className="flex flex-col">
            {/* Alert 1 (Unread - High Priority) */}
            <div className="flex items-start gap-4 border-l-2 border-blue-500 p-4 hover:bg-white/5 transition-colors cursor-pointer relative">
              <div className="shrink-0 mt-1">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white">Deal Approved: ₱15M LIMA Estate</h4>
                <p className="text-sm text-slate-400 mt-1">Director has approved the split. Your ₱100,000 override is unlocked.</p>
                <span className="text-xs text-slate-500 mt-2">Just now</span>
              </div>
            </div>

            {/* Alert 2 (Unread - Action Required) */}
            <div className="flex items-start gap-4 border-l-2 border-blue-500 p-4 border-t border-slate-800 hover:bg-white/5 transition-colors cursor-pointer relative">
              <div className="shrink-0 mt-1">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white">Pending Approval: Lumina Homes</h4>
                <p className="text-sm text-slate-400 mt-1">Juan Dela Cruz submitted a ₱1.8M deal. Awaiting Manager validation.</p>
                <span className="text-xs text-slate-500 mt-2">12 mins ago</span>
              </div>
            </div>

            {/* Alert 3 (Read - System) */}
            <div className="flex items-start gap-4 border-l-2 border-transparent p-4 border-t border-slate-800 hover:bg-white/5 transition-colors cursor-pointer relative">
              <div className="shrink-0 mt-1">
                <Info className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white">Lead Gen Trigger</h4>
                <p className="text-sm text-slate-400 mt-1">A new VIP investor has requested an allocation in Batangas.</p>
                <span className="text-xs text-slate-500 mt-2">2 hours ago</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
