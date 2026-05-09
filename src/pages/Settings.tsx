import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Lock, Camera, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, storage } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface SettingsProps {
  userRole?: 'super_admin' | 'brokerage_admin' | 'agency_admin' | 'director' | 'manager' | 'agent';
}

export default function Settings({ userRole: defaultRole = 'agency_admin' }: SettingsProps) {
  const { userProfile } = useAuth();
  
  let role = defaultRole;
  if (userProfile?.role) {
    if (userProfile.role === 'super_admin') role = 'super_admin';
    else if (userProfile.role === 'brokerage_admin') role = 'brokerage_admin';
    else if (userProfile.role === 'director') role = 'director';
    else if (userProfile.role === 'manager') role = 'manager';
    else if (userProfile.role === 'agent') role = 'agent';
  }

  const isAdmin = role === 'brokerage_admin' || role === 'super_admin';
  const isMiddleManager = role === 'director' || role === 'manager';
  const isAgent = role === 'agent';

  let availableTabs: string[] = [];
  if (isAdmin) {
    availableTabs = ['Profile', 'Billing', 'Integrations'];
  } else if (isMiddleManager) {
    availableTabs = ['Profile', 'Notifications'];
  } else if (isAgent) {
    availableTabs = ['Profile'];
  }

  const [activeTab, setActiveTab] = useState('Profile');
  const [isUploading, setIsUploading] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userProfile) return;

    setIsUploading(true);
    try {
      const photoRef = ref(storage, `profile_photos/${userProfile.uid}/${Date.now()}_${file.name}`);
      const uploadTask = await uploadBytes(photoRef, file);
      const photoURL = await getDownloadURL(uploadTask.ref);

      await updateDoc(doc(db, 'users', userProfile.uid), { photoURL });
    } catch (error: any) {
      console.error("Firebase Error:", error);
      alert(`Upload Failed: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState({
    emailAlerts: true,
    pushNotifications: true,
    smsRouting: false
  });

  const handleSaveNotifications = async () => {
    if (!userProfile) return;
    setIsSavingNotifications(true);
    try {
      await updateDoc(doc(db, 'users', userProfile.uid), {
        notificationPrefs: notifPrefs
      });
      alert("Notification preferences updated.");
    } catch (error: any) {
      console.error("Firebase Error:", error);
      alert(`Update Failed: ${error.message}`);
    } finally {
      setIsSavingNotifications(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col mb-8 mt-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          EXECUTIVE COMMAND &gt; SETTINGS
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          {isAdmin ? 'Platform Settings' : 'Account Settings'}
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          {isAdmin 
            ? 'Manage your agency profile, integrations, and billing.' 
            : 'Manage your personal account credentials.'}
        </p>
      </div>

      {availableTabs.length > 0 && (
        <div className="flex space-x-6 border-b border-slate-200 dark:border-slate-700">
          {availableTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 px-2 text-sm transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600 font-medium'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {activeTab === 'Profile' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <Card className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
            <CardHeader className="border-b border-slate-100 dark:border-slate-700 pb-4">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center gap-6 mb-8 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="relative group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-sm">
                    {userProfile?.photoURL ? (
                      <img src={userProfile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-slate-400">
                        {userProfile?.email.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <label className="absolute -bottom-2 -right-2 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg cursor-pointer transition-transform hover:scale-110">
                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                    <input type="file" className="hidden" onChange={handlePhotoUpload} disabled={isUploading} />
                  </label>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Profile Photo</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Upload a professional headshot. Max 2MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">User ID (System)</label>
                  <Input value={userProfile?.uid} readOnly className="bg-slate-50 dark:bg-slate-900/50 font-mono text-xs" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Account Role</label>
                  <Input value={userProfile?.role} readOnly className="bg-slate-50 dark:bg-slate-900/50 font-black text-emerald-500" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email Address</label>
                  <Input value={userProfile?.email} readOnly className="bg-slate-50 dark:bg-slate-900/50" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Agency ID</label>
                  <Input value={userProfile?.brokerageId} readOnly className="bg-slate-50 dark:bg-slate-900/50" />
                </div>
              </div>
            </CardContent>
          </Card>

          {isAdmin && (
            <Card className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
              <CardHeader className="border-b border-slate-100 dark:border-slate-700 pb-4">
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Business Profile</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Agency Name</label>
                    <Input placeholder="e.g. Lumina Holdings" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Type of Business</label>
                    <select className="flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2">
                      <option value="Sole Proprietorship">Sole Proprietorship</option>
                      <option value="Partnership">Partnership</option>
                      <option value="Corporation (Inc.)">Corporation (Inc.)</option>
                      <option value="One Person Corporation (OPC)">One Person Corporation (OPC)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Business Phone</label>
                    <Input placeholder="+63 2 8123 4567" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mobile Number</label>
                    <Input placeholder="+63 917 123 4567" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Timezone</label>
                    <Input defaultValue="Asia/Manila (GMT+8)" readOnly className="bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Business Address</label>
                    <Input placeholder="123 Ayala Avenue, Makati City" />
                  </div>
                </div>
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg">
                    Save Business Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50 rounded-xl flex gap-3">
            <Lock className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-400 leading-relaxed">
              <strong>Security Protocol Active:</strong> Your core identity and role are managed by your Brokerage Admin. To request changes to your name or assignment, please contact your unit director.
            </p>
          </div>
        </div>
      )}

      {isMiddleManager && activeTab === 'Notifications' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <Card className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
            <CardHeader className="border-b border-slate-100 dark:border-slate-700 pb-4">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-white">Email Alerts</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Receive daily summaries and important updates via email.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={notifPrefs.emailAlerts}
                    onChange={(e) => setNotifPrefs({...notifPrefs, emailAlerts: e.target.checked})}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-slate-900 dark:text-white">Real-Time Push Notifications</h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Get instant alerts for urgent items like new deals.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={notifPrefs.pushNotifications}
                    onChange={(e) => setNotifPrefs({...notifPrefs, pushNotifications: e.target.checked})}
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>

              {role === 'director' && (
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                  <div>
                    <h4 className="font-medium text-indigo-900 flex items-center gap-2">
                       VIP High-Ticket SMS Routing <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Premium</span>
                    </h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Bypass standard channels for deals over ₱10M.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={notifPrefs.smsRouting}
                      onChange={(e) => setNotifPrefs({...notifPrefs, smsRouting: e.target.checked})}
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              )}

              <Button 
                onClick={handleSaveNotifications}
                disabled={isSavingNotifications}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 text-lg rounded-xl mt-6 shadow-xl transition-all active:scale-[0.98]"
              >
                {isSavingNotifications ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : null}
                Save Notification Preferences
              </Button>

            </CardContent>
          </Card>
        </div>
      )}

      {isAdmin && activeTab === 'Billing' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <Card className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
            <CardHeader className="border-b border-slate-100 dark:border-slate-700 pb-4">
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Subscription &amp; Billing</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Current Plan</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">Velocity Core</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Billing Cycle</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">Pay-Per-Deployment</div>
                </div>
              </div>
              <Button 
                onClick={() => window.dispatchEvent(new Event('openUpgradeModal'))}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-6 text-lg rounded-xl"
              >
                Upgrade to Enterprise AI
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {isAdmin && activeTab === 'Integrations' && (
        <div className="animate-in fade-in duration-300">
          <Card className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 overflow-hidden relative min-h-[400px]">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 shrink-0 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-2">Enterprise Tier Required</h3>
              <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 max-w-md mb-8">
                Unlock automated review routing and custom set-and-forget post-tour surveys.
              </p>
              <Button 
                onClick={() => window.dispatchEvent(new Event('openUpgradeModal'))}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium px-8 py-6 rounded-xl"
              >
                Upgrade Plan to Unlock
              </Button>
            </div>
            
            {/* Background dummy content to make it look like a locked UI */}
            <CardContent className="p-4 md:p-8 opacity-20 pointer-events-none filter blur-[2px] min-h-[400px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`border border-slate-200 dark:border-slate-700 p-4 md:p-6 rounded-xl flex items-start space-x-4 ${i > 2 ? 'hidden md:flex' : ''}`}>
                     <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-200 rounded-lg shrink-0"></div>
                     <div className="w-full">
                       <div className="h-4 md:h-5 w-24 md:w-32 bg-slate-200 rounded mb-2"></div>
                       <div className="h-3 md:h-4 w-full max-w-[200px] bg-slate-100 rounded"></div>
                     </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
