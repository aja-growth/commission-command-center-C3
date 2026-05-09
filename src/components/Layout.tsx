import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { Brokerage } from '../types';
import { Button } from './ui/button';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, 
  ShieldCheck, 
  Users, 
  MessageSquare, 
  ShieldHalf, 
  Settings, 
  PanelLeftClose, 
  PanelLeftOpen,
  Menu,
  X,
  GitBranch,
  Layers,
  BarChart2,
  Calculator,
  LogOut,
  ClipboardList,
  Moon,
  Sun,
  Bell
} from 'lucide-react';
import { cn } from '../lib/utils';

import { UpgradeModal } from './UpgradeModal';
import { NotificationDropdown } from './NotificationDropdown';

export function Layout({ children }: { children: React.ReactNode }) {
  const { userProfile, logout } = useAuth();
  const [brokerage, setBrokerage] = useState<Brokerage | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleOpenModal = () => setIsUpgradeModalOpen(true);
    window.addEventListener('openUpgradeModal', handleOpenModal);
    return () => window.removeEventListener('openUpgradeModal', handleOpenModal);
  }, []);

  useEffect(() => {
    if (!userProfile?.brokerageId || userProfile.role === 'super_admin') return;
    
    // Attempt to read brokerage to get branding
    const bRef = doc(db, 'brokerages', userProfile.brokerageId);
    const unSub = onSnapshot(bRef, (snap) => {
      if (snap.exists()) {
        setBrokerage(snap.data() as Brokerage);
      }
    });

    return () => unSub();
  }, [userProfile]);
  
  if (!userProfile) return <>{children}</>;

  const primaryColor = brokerage?.primaryColor || '#6B4226'; 
  const accentColor = brokerage?.accentColor || '#EAB308';
  const secondaryColor = brokerage?.secondaryColor || '#2563EB';
  const neutralColor = brokerage?.neutralColor || '#FFFFFF';
  
  const isWhiteLabeled = !!brokerage?.logoUrl;
  const brandName = isWhiteLabeled ? (brokerage?.name || 'AIT Tourism') : 'AJA Sarah Marketer';
  const logoUrl = brokerage?.logoUrl || "/AJA-Sarah-Marketer-wht-OR.png";
  
  // Navigation items based on screenshot
  const superAdminNavItems = [
    { name: 'Active Deployments', icon: LayoutGrid, path: '/deployments' },
    { name: 'Sub-Accounts', icon: ShieldCheck, path: '/' },
    { name: 'Agency Directory', icon: Users, path: '/clients' },
    { name: 'Global Broadcast', icon: MessageSquare, path: '/broadcast' },
    { name: 'Staffs', icon: ShieldHalf, path: '/staffs' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const adminNavItems = [
    { name: 'Dashboard', icon: LayoutGrid, path: '/dashboard' },
    { name: 'Approval Pipeline', icon: Layers, path: '/approvals' },
    { name: 'Reports', icon: BarChart2, path: '/reports' },
    { name: 'Rules Engine', icon: Calculator, path: '/rules-engine' },
    { name: 'Staffs', icon: ShieldHalf, path: '/staffs' },
    { name: 'Sales Network', icon: GitBranch, path: '/topology' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const managerDirectorNavItems = [
    { name: 'Dashboard', icon: LayoutGrid, path: '/' },
    { name: 'Reports', icon: BarChart2, path: '/reports' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];
  
  const restrictedNavItems = [
    { name: 'Dashboard', icon: LayoutGrid, path: '/' },
    { name: 'Reports', icon: BarChart2, path: '/reports' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];
  
  let navItems = adminNavItems;
  if (userProfile.role === 'super_admin') navItems = superAdminNavItems;
  else if (userProfile.role === 'manager' || userProfile.role === 'director') {
    navItems = managerDirectorNavItems;
  }
  else if (userProfile.role === 'agent') {
    navItems = restrictedNavItems;
  }

  return (
    <div className="flex h-screen bg-[#0F172A] font-sans overflow-hidden transition-colors" style={{ 
      '--color-primary': primaryColor, 
      '--color-accent': accentColor,
      '--color-secondary': secondaryColor,
      '--color-neutral': neutralColor
    } as React.CSSProperties}>
      
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div 
        className={cn(
          "fixed md:relative z-50 flex flex-col h-full bg-slate-900 text-slate-300 border-r border-slate-800 transition-all duration-300 ease-in-out shrink-0",
          isCollapsed ? "w-[72px]" : "w-[280px]",
          isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Header & Branding */}
        <div className={cn("h-[80px] flex items-center border-b border-slate-800 transition-all duration-300", isCollapsed ? "justify-center" : "justify-between px-4 sm:px-6")}>
          {!isCollapsed && (
            <div className="flex items-center min-w-0 overflow-hidden">
              <img src={logoUrl} alt="Logo" className="h-10 object-contain shrink-0 mr-3" />
            </div>
          )}
          
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden md:flex text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors focus:outline-none shrink-0"
          >
            {isCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 shrink-0 ml-2"
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Navigation Links */}
        <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto overflow-x-hidden flex flex-col items-center md:items-stretch">
          {!isCollapsed && (
            <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 mt-2 animate-in fade-in duration-300">
              Main Navigation
            </div>
          )}
          
          {navItems.map((item, idx) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={idx}
                to={item.path}
                className={cn(
                  "flex items-center w-full px-3 py-2.5 rounded-lg font-medium text-[14px] transition-all duration-200 group relative",
                  isActive 
                    ? "bg-slate-800/80 text-white border border-slate-700/50 shadow-sm" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent",
                  isCollapsed ? "justify-center" : "justify-start"
                )}
              >
                <item.icon size={20} className={cn("shrink-0", isActive ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300")} />
                
                {!isCollapsed && (
                  <span className="ml-3 truncate">{item.name}</span>
                )}

                {/* Tooltip for collapsed state */}
                {isCollapsed && (
                  <div className="absolute left-[80px] bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50 border border-slate-700 shadow-xl">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
        
        {/* Footer Actions */}
        <div className="p-4 flex flex-col gap-4 border-t border-slate-800 bg-slate-900 mt-auto">
          {(userProfile.role === 'super_admin' || userProfile.role === 'brokerage_admin') && (
            <Button 
              variant="outline" 
              onClick={() => setIsUpgradeModalOpen(true)}
              className={cn(
                 "w-full bg-slate-800 hover:bg-slate-700 text-white border-slate-700 hover:border-slate-600 transition-colors shadow-sm",
                 isCollapsed ? "px-0 justify-center h-10 w-10 flex-shrink-0 mx-auto" : ""
              )}
            >
               {isCollapsed ? <ShieldCheck size={18} className="text-emerald-400" /> : "Upgrade Plan"}
            </Button>
          )}

          <div className={cn(
             "flex items-center group cursor-pointer rounded-lg hover:bg-slate-800/50 p-1.5 transition-colors",
             isCollapsed ? "justify-center" : "justify-between"
          )}>
            <div className="flex items-center min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-emerald-500 font-bold text-white flex items-center justify-center shrink-0 shadow-sm text-sm border-2 border-slate-900 group-hover:border-slate-800 transition-colors">
                {userProfile.photoURL ? (
                  <img src={userProfile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  userProfile.email.substring(0, 2).toUpperCase()
                )}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col ml-3 min-w-0 animate-in fade-in duration-300">
                  <span className="text-sm font-bold text-white truncate">{userProfile.email}</span>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 truncate uppercase tracking-tight">ID: {userProfile.uid.slice(0, 8)}...</span>
                  <span className="text-[10px] text-emerald-400 font-black uppercase mt-0.5 truncate">{userProfile.role}</span>
                </div>
              )}
            </div>
            
            {/* Sign out button embedded in profile area or icon for collapsed */}
            {!isCollapsed && (
               <button 
                 onClick={async () => { await logout(); navigate('/'); }}
                 className="text-slate-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-400/10 transition-all ml-2 shrink-0 group/logout"
                 title="Sign Out"
               >
                 <LogOut size={18} className="group-hover/logout:translate-x-0.5 transition-transform" />
               </button>
            )}
            {isCollapsed && (
               <button 
                 onClick={async () => { await logout(); navigate('/'); }}
                 className="absolute bottom-4 left-4 w-10 h-10 opacity-0 group-hover:opacity-100 flex items-center justify-center bg-red-600 text-white rounded-full transition-all shadow-lg hover:bg-red-700"
                 title="Sign Out"
               >
                 <LogOut size={18} />
               </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#0F172A] transition-colors relative">
        
        {userProfile.role !== 'super_admin' && (brokerage?.tier === 3 || !brokerage?.tier) ? (
          <div className="shrink-0 w-full z-20 relative flex flex-col">
            <div 
              className="w-full px-4 sm:px-6 py-2 sm:py-4 flex flex-col md:flex-row items-start md:items-center justify-between transition-colors"
              style={{ backgroundColor: primaryColor }}
            >
              <div className="flex items-center w-full md:w-auto relative mb-3 md:mb-0">
                 {/* Mobile Menu Toggle */}
                 <button 
                   onClick={() => setIsMobileOpen(true)}
                   className="text-white/80 hover:text-white mr-3 focus:outline-none md:hidden p-1 bg-black/10 rounded-md"
                 >
                   <Menu size={20} />
                 </button>
  
                 <div className="flex flex-col">
                   
                   <div className="flex items-center">
                     <div 
                        className="w-10 h-10 md:w-16 md:h-16 rounded-xl shadow-sm flex items-center justify-center p-1 md:p-2 mr-3 md:mr-4 shrink-0 transition-colors"
                        style={{ backgroundColor: neutralColor }}
                     >
                       <img src="/aja-sm2.png" alt="Logo" className="max-w-full max-h-full object-contain" />
                     </div>
                     <div className="flex flex-col justify-center min-w-0">
                       <h1 className="text-sm md:text-xl font-bold flex items-center gap-1.5 md:gap-2 leading-none">
                         <span className="text-white truncate whitespace-nowrap">{brandName}</span>
                         <span className="text-white/50 hidden md:inline">|</span>
                         <span style={{ color: accentColor }} className="text-[12px] md:text-xl hidden sm:inline truncate whitespace-nowrap">Command Center</span>
                       </h1>
                       <p className="text-white/80 text-[7px] md:text-[9px] tracking-[0.1em] md:tracking-[0.2em] font-bold mt-0.5 md:mt-1 uppercase hidden sm:block">Powered by AJA Sarah Marketer</p>
                     </div>
                   </div>
                 </div>
              </div>
  
              {/* Right side Info Group */}
              <div className="flex flex-row items-center justify-between md:justify-end w-full md:w-auto gap-3 md:gap-6 pt-2 md:pt-0 border-t border-white/10 md:border-0">
                <div className="flex items-center gap-2 md:gap-3">
                  {(userProfile.role === 'super_admin' || userProfile.role === 'brokerage_admin') && (
                    <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 hover:text-white bg-transparent h-8 md:h-10 text-[10px] md:text-sm px-2 md:px-4 hidden sm:flex">
                      <ClipboardList size={14} className="md:mr-2" /> <span>AUDIT LOG</span>
                    </Button>
                  )}
                  
                  <NotificationDropdown />
                </div>
  
                <div className="flex items-center divide-x divide-white/20">
                  <div className="pr-3 md:pr-4 flex flex-col items-end">
                    <span className="text-white text-[7px] md:text-[9px] font-bold uppercase tracking-widest leading-tight">View As:</span>
                    <span className="font-bold text-[9px] md:text-sm tracking-wide uppercase" style={{ color: accentColor }}>
                       {userProfile.role === 'super_admin' ? 'SUPER ADMIN' : userProfile.role.replace(/_/g, ' ').toUpperCase()}
                    </span>
                  </div>
                  <div className="pl-3 md:pl-4 flex flex-col items-end">
                    <span className="text-sm md:text-2xl font-black leading-none" style={{ color: accentColor }}>
                      {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-white text-[7px] md:text-[9px] uppercase tracking-wider font-bold mt-0.5 md:mt-1">
                      {currentTime.toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Bottom border line */}
            <div className="h-1.5 w-full" style={{ backgroundColor: accentColor }}></div>
          </div>
        ) : (
          <div className="h-16 flex items-center justify-between md:justify-end px-4 sm:px-8 mt-2 md:mt-4 shrink-0 z-20 relative">
            <div className="flex items-center md:hidden">
              <button 
                onClick={() => setIsMobileOpen(true)}
                className="text-slate-600 hover:text-slate-900 mr-3 focus:outline-none p-1 rounded-md hover:bg-slate-200 transition-colors"
              >
                <Menu size={24} />
              </button>
              <img src="/aja-sm2.png" alt="Logo" className="h-8 object-contain drop-shadow-sm" />
            </div>
            <div className="flex items-center ml-auto">

              <div className="bg-slate-900 rounded-full shadow-md border border-slate-700/50 flex items-center justify-center p-0.5 relative z-50">
                <NotificationDropdown />
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-auto p-4 sm:p-8 pt-4 bg-[#0F172A] text-slate-200">
          {children}
        </main>
      </div>

      <UpgradeModal 
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
      />
    </div>
  );
}
