import React, { useState } from 'react';
import { db, storage, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Switch } from '../components/ui/switch';
import { useAuth } from '../context/AuthContext';

export default function SuperAdminPortal() {
  const { userProfile } = useAuth();
  const [slugId, setSlugId] = useState('');
  const [brokerageName, setBrokerageName] = useState('');
  const [maxNodes, setMaxNodes] = useState('5');
  const [adminEmail, setAdminEmail] = useState('');
  
  // CRM Contact Details
  const [companyAddress, setCompanyAddress] = useState('');
  const [officeLandline, setOfficeLandline] = useState('');
  const [adminMobileNumber, setAdminMobileNumber] = useState('');
  const [adminFirstName, setAdminFirstName] = useState('');
  const [adminLastName, setAdminLastName] = useState('');

  // Default Commission Template
  const [applyCommissionTemplate, setApplyCommissionTemplate] = useState(false);
  const [defaultGross, setDefaultGross] = useState('5');
  const [defaultAgentSplit, setDefaultAgentSplit] = useState('60');
  const [defaultManagerOverride, setDefaultManagerOverride] = useState('10');
  const [defaultDirectorOverride, setDefaultDirectorOverride] = useState('10');

  // Brand Injection
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [primaryColor, setPrimaryColor] = useState('#0f172a');
  const [accentColor, setAccentColor] = useState('#f59e0b');
  const [secondaryColor, setSecondaryColor] = useState('#64748b');
  const [neutralColor, setNeutralColor] = useState('#ffffff');

  // Infrastructure Tier
  const [infrastructureTier, setInfrastructureTier] = useState<number>(1);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSlugId(e.target.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, ''));
  };

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slugId || !brokerageName || !maxNodes || !adminEmail) return;
    
    setLoading(true);
    setSuccess('');
    
    try {
      let logoUrl = '';
      if (logoFile) {
        const logoRef = ref(storage, `brokerages/${slugId}/logo-${Date.now()}`);
        await uploadBytes(logoRef, logoFile);
        logoUrl = await getDownloadURL(logoRef);
      }

      const bRef = doc(db, 'brokerages', slugId);
      const payload: any = {
        id: slugId,
        name: brokerageName,
        visibilityToggle: false,
        maxDeveloperNodes: parseInt(maxNodes),
        adminEmail: adminEmail,
        companyAddress,
        officeLandline,
        adminMobileNumber,
        adminFirstName,
        adminLastName,
        primaryColor,
        accentColor,
        secondaryColor,
        neutralColor,
        infrastructureTier,
      };

      if (logoUrl) {
        payload.logoUrl = logoUrl;
      }

      if (applyCommissionTemplate) {
        payload.defaultCommissionTemplate = {
          defaultGross: parseFloat(defaultGross),
          defaultAgentSplit: parseFloat(defaultAgentSplit),
          defaultManagerOverride: parseFloat(defaultManagerOverride),
          defaultDirectorOverride: parseFloat(defaultDirectorOverride)
        };
      }

      await setDoc(bRef, payload);
      
      // Create corresponding BrokerageAdmin user
      const userRef = doc(collection(db, 'users'));
      await setDoc(userRef, {
        uid: userRef.id,
        email: adminEmail,
        role: 'BrokerageAdmin',
        brokerageId: slugId,
        firstName: adminFirstName,
        lastName: adminLastName,
        managerUid: null,
        directorUid: null
      });

      setSuccess('Brokerage provisioned successfully!');
      
      // Reset form
      setSlugId('');
      setBrokerageName('');
      setAdminEmail('');
      setCompanyAddress('');
      setOfficeLandline('');
      setAdminMobileNumber('');
      setAdminFirstName('');
      setAdminLastName('');
      setApplyCommissionTemplate(false);
      setDefaultGross('5');
      setDefaultAgentSplit('60');
      setDefaultManagerOverride('10');
      setDefaultDirectorOverride('10');
      setLogoFile(null);
      setPrimaryColor('#2563eb');
      setAccentColor('#1e40af');
      setSecondaryColor('#0f172a');
      setNeutralColor('#f8fafc');
      setInfrastructureTier(1);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `brokerages/${slugId}`);
      } catch (formattedErr: any) {
        setSuccess('');
        alert(`Upload Failed: ${formattedErr.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (userProfile?.role !== 'SuperAdmin') {
    return <div className="p-8 text-red-500">Access Denied</div>;
  }

  const inputClass = "bg-slate-900 border-slate-700 text-white placeholder:text-slate-500";
  const labelClass = "text-slate-200 font-medium";

  return (
    <div className="pb-12 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col space-y-2 mb-8 mt-2">
        <h1 className="text-3xl font-bold text-white tracking-tight">Agency Provisioning Vault</h1>
        <p className="text-slate-400">Create a new tenant workspace, configure CRM identity, and inject brand standards.</p>
      </div>

      <form onSubmit={handleProvision} className="space-y-8">
        {/* Section 1 */}
        <Card className="bg-slate-800 shadow-md border border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">1. Core Identity</CardTitle>
            <CardDescription className="text-slate-400">Namespace and display details for the new tenant.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="adminEmail" className={labelClass}>Agency Admin Email (Login Identity)</Label>
              <Input id="adminEmail" type="email" className={inputClass} value={adminEmail} onChange={e => setAdminEmail(e.target.value)} placeholder="admin@agency.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brokerageName" className={labelClass}>Agency Name</Label>
              <Input id="brokerageName" className={inputClass} value={brokerageName} onChange={e => setBrokerageName(e.target.value)} placeholder="e.g., Apex Nexus Partners" required />
            </div>
          </CardContent>
        </Card>

        {/* Section 2 */}
        <Card className="bg-slate-800 shadow-md border border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">2. CRM Contact Details</CardTitle>
            <CardDescription className="text-slate-400">Official contact parameters for the agency.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="companyAddress" className={labelClass}>Company Address</Label>
              <Input id="companyAddress" className={inputClass} value={companyAddress} onChange={e => setCompanyAddress(e.target.value)} placeholder="Corporate Ave..." required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="officeLandline" className={labelClass}>Office Landline</Label>
                <Input id="officeLandline" className={inputClass} value={officeLandline} onChange={e => setOfficeLandline(e.target.value)} placeholder="+63 2 123 4567" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminMobileNumber" className={labelClass}>Admin Mobile Number</Label>
                <Input id="adminMobileNumber" className={inputClass} value={adminMobileNumber} onChange={e => setAdminMobileNumber(e.target.value)} placeholder="+63 9xx xxx xxxx" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminFirstName" className={labelClass}>Admin First Name</Label>
                <Input id="adminFirstName" className={inputClass} value={adminFirstName} onChange={e => setAdminFirstName(e.target.value)} placeholder="First Name" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminLastName" className={labelClass}>Admin Last Name</Label>
                <Input id="adminLastName" className={inputClass} value={adminLastName} onChange={e => setAdminLastName(e.target.value)} placeholder="Last Name" required />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3 */}
        <Card className="bg-slate-800 shadow-md border border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">3. System Configuration</CardTitle>
            <CardDescription className="text-slate-400">Roles, limits, and dynamic scaling rules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="slugId" className={labelClass}>URL Slug ID</Label>
                <Input id="slugId" className={inputClass} value={slugId} onChange={handleSlugChange} placeholder="e.g., apex-nexus-partners" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxNodes" className={labelClass}>Max Developer Nodes</Label>
                <Input id="maxNodes" className={inputClass} type="number" value={maxNodes} onChange={e => setMaxNodes(e.target.value)} required min="1" />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700">
              <div className="flex items-center space-x-3 mb-4">
                <Switch id="applyCommissionTemplate" checked={applyCommissionTemplate} onCheckedChange={setApplyCommissionTemplate} className="data-[state=checked]:bg-[#6D4928]" />
                <Label htmlFor="applyCommissionTemplate" className="text-base font-medium text-slate-200">Apply Default Commission Template</Label>
              </div>
              
              {applyCommissionTemplate && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-900/50 p-5 rounded-lg border border-slate-700 text-sm">
                  <div className="space-y-2">
                    <Label htmlFor="defaultGross" className={labelClass}>Default Gross (%)</Label>
                    <Input id="defaultGross" className={inputClass} type="number" step="0.001" value={defaultGross} onChange={e => setDefaultGross(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defaultAgentSplit" className={labelClass}>Default Agent Split (%)</Label>
                    <Input id="defaultAgentSplit" className={inputClass} type="number" step="0.001" value={defaultAgentSplit} onChange={e => setDefaultAgentSplit(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defaultManagerOverride" className={labelClass}>Default Manager Override (%)</Label>
                    <Input id="defaultManagerOverride" className={inputClass} type="number" step="0.001" value={defaultManagerOverride} onChange={e => setDefaultManagerOverride(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defaultDirectorOverride" className={labelClass}>Default Director Override (%)</Label>
                    <Input id="defaultDirectorOverride" className={inputClass} type="number" step="0.001" value={defaultDirectorOverride} onChange={e => setDefaultDirectorOverride(e.target.value)} required />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Section 4 */}
        <Card className="bg-slate-800 shadow-md border border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">4. Infrastructure Tier</CardTitle>
            <CardDescription className="text-slate-400">Assign the operational capabilities for this tenant.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-w-md">
              <Label htmlFor="infrastructureTier" className={labelClass}>Select Tier</Label>
              <select 
                id="infrastructureTier" 
                value={infrastructureTier}
                onChange={(e) => setInfrastructureTier(Number(e.target.value))}
                className="flex h-10 w-full items-center justify-between rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm ring-offset-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 text-white"
              >
                <option value={1}>Tier 1 (Core CRM)</option>
                <option value={2}>Tier 2 (Growth Matrix)</option>
                <option value={3}>Tier 3 (Executive Command)</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Section 5 (Tier 3 Only) */}
        {infrastructureTier === 3 && (
          <Card className="bg-slate-800 shadow-md border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
            <CardHeader>
              <CardTitle className="text-white">5. Brand Injection</CardTitle>
              <CardDescription className="text-slate-400">White-labeling parameters applied instantly upon agency login.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="border border-dashed border-slate-600 rounded-lg p-6 flex flex-col md:flex-row items-center gap-6 hover:bg-slate-700/50 transition-colors">
                {/* Logo Preview Area */}
                <div className="w-24 h-24 shrink-0 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center overflow-hidden">
                  {logoFile ? (
                    <img src={URL.createObjectURL(logoFile)} alt="Logo Preview" className="w-full h-full object-contain p-2" />
                  ) : (
                    <div className="text-slate-500 text-xs font-medium text-center px-2">No Logo</div>
                  )}
                </div>
                
                {/* Upload Controls */}
                <div className="flex flex-col items-start space-y-2">
                  <Label htmlFor="logoUpload" className="text-base font-bold text-white uppercase tracking-wide">UPLOAD AGENCY LOGO</Label>
                  <p className="text-sm text-slate-400">Format: PNG (Transparent). Max Size: 100KB.</p>
                  <div className="pt-2 w-full">
                    <Input 
                      id="logoUpload" 
                      type="file" 
                      accept="image/png, image/jpeg" 
                      onChange={handleLogoChange} 
                      className="max-w-md bg-slate-900 border-slate-700 text-slate-300 cursor-pointer file:cursor-pointer file:bg-slate-800 file:text-white file:border-0 file:rounded-md file:px-4 file:py-1 file:mr-4 file:hover:bg-slate-700" 
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PRIMARY</Label>
                  <div className="h-12 w-full rounded-md shadow-inner border-2 border-slate-600 cursor-pointer relative overflow-hidden" style={{ backgroundColor: primaryColor }}>
                     <input id="primaryColor" type="color" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="accentColor" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ACCENT</Label>
                  <div className="h-12 w-full rounded-md shadow-inner border-2 border-slate-600 cursor-pointer relative overflow-hidden" style={{ backgroundColor: accentColor }}>
                     <input id="accentColor" type="color" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" value={accentColor} onChange={e => setAccentColor(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="secondaryColor" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SECONDARY</Label>
                  <div className="h-12 w-full rounded-md shadow-inner border-2 border-slate-600 cursor-pointer relative overflow-hidden" style={{ backgroundColor: secondaryColor }}>
                     <input id="secondaryColor" type="color" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="neutralColor" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">NEUTRAL</Label>
                  <div className="h-12 w-full rounded-md shadow-inner border-2 border-slate-600 cursor-pointer relative overflow-hidden" style={{ backgroundColor: neutralColor }}>
                     <input id="neutralColor" type="color" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" value={neutralColor} onChange={e => setNeutralColor(e.target.value)} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="pt-4">
          <Button 
            type="submit" 
            size="lg" 
            className="w-full text-lg h-14 font-bold text-white shadow-xl transition-all hover:scale-[1.01] bg-gradient-to-r from-[#b29b5c] to-[#6D4928] border-0" 
            disabled={loading}
          >
            {loading ? 'Provisioning Agency...' : 'Initialize Tenant'}
          </Button>
          {success && <div className="mt-4 p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md text-center font-medium">{success}</div>}
        </div>
      </form>
    </div>
  );
}
