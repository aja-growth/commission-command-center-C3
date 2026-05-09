import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, getDocs, limit } from 'firebase/firestore';
import { Deal, DealStatus } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { X, UploadCloud, Plus, AlertCircle } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, auth } from '../lib/firebase';
import { DealCard } from '../components/Deals/DealCard';
import imageCompression from 'browser-image-compression';
import { toast } from 'sonner';

export default function AgentPortal() {
  const { userProfile } = useAuth();
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [clientName, setClientName] = useState('');
  const [developerNodes, setDeveloperNodes] = useState<{id: string, developerName: string}[]>([]);
  const [developerNodeId, setDeveloperNodeId] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!userProfile?.uid) return;

    const q = query(
      collection(db, 'deals'),
      where('agentUid', '==', userProfile.uid)
    );

    // Fetch Developer Nodes
    const nodesQ = query(collection(db, 'developerNodes'));
    const unsubscribeNodes = onSnapshot(nodesQ, (snapshot) => {
      const nodeList = snapshot.docs.map(doc => ({
        id: doc.id,
        developerName: doc.data().developerName
      }));
      setDeveloperNodes(nodeList);
    });

    const unsubscribeDeals = onSnapshot(q, (snapshot) => {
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

    return () => {
      unsubscribeNodes();
      unsubscribeDeals();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [userProfile, previewUrl]);

  const handleSubmitDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;

    setUploading(true);
    try {
      let finalFile = file;
      
      // Lightweight Manual Canvas Compression
      const compressImage = async (imgFile: File): Promise<File> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(imgFile);
          reader.onload = (event) => {
            const img = new Image();
            img.src = event.target?.result as string;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              let width = img.width;
              let height = img.height;
              const MAX_WIDTH = 1920;
              const MAX_HEIGHT = 1080;

              if (width > height) {
                if (width > MAX_WIDTH) {
                  height *= MAX_WIDTH / width;
                  width = MAX_WIDTH;
                }
              } else {
                if (height > MAX_HEIGHT) {
                  width *= MAX_HEIGHT / height;
                  height = MAX_HEIGHT;
                }
              }

              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              ctx?.drawImage(img, 0, 0, width, height);
              
              canvas.toBlob((blob) => {
                if (blob) {
                  const compressedFile = new File([blob], imgFile.name, {
                    type: 'image/webp',
                    lastModified: Date.now(),
                  });
                  resolve(compressedFile);
                } else {
                  reject(new Error('Canvas toBlob failed'));
                }
              }, 'image/webp', 0.8); // 80% quality
            };
            img.onerror = (e) => reject(e);
          };
          reader.onerror = (e) => reject(e);
        });
      };


      if (file && file.type.startsWith('image/')) {
        try {
          finalFile = await compressImage(file);
          console.log("Image optimized via manual canvas script.");
        } catch (err) {
          console.error("Manual compression failed:", err);
          finalFile = file;
        }
      } else if (file && file.type === 'application/pdf') {
        console.log("PDF detected. Bypassing compression.");
        finalFile = file;
      }

      let receiptUrl = '';
      if (finalFile) {
        const uid = auth.currentUser?.uid || userProfile?.uid || 'demo-agent-123';
        const fileRef = ref(storage, `receipts/${uid}/${Date.now()}-${finalFile.name}`);
        const uploadResult = await uploadBytes(fileRef, finalFile);
        receiptUrl = await getDownloadURL(uploadResult.ref);
      }

      const managerUid = userProfile?.managerUid || "";
      const directorUid = userProfile?.directorUid || "";
      const agencyId = userProfile?.agencyId || userProfile?.brokerageId || "";

      // Step 3: Payload Construction
      const selectedNode = developerNodes.find(n => n.id === developerNodeId);
      
      const dealData = {
        agentUid: auth?.currentUser?.uid || userProfile?.uid || 'demo-agent-123',
        agentName: userProfile?.email?.split('@')[0] || 'demo.agent', 
        brokerageId: userProfile?.brokerageId || 'demo-brokerage',
        agencyId: agencyId || 'demo-agency',
        managerUid: managerUid || 'demo-manager',
        directorUid: directorUid || 'demo-director',
        developerNodeId,
        developerName: selectedNode?.developerName || 'Unknown Developer',
        clientName,
        totalContractPrice: parseFloat(totalPrice),
        status: 'PENDING_MANAGER' as DealStatus,
        currentHandlerRole: 'manager',
        receiptUrl, // Attach the uploaded file URL
        auditTrail: [{
          action: 'Created',
          role: 'agent',
          timestamp: new Date(),
          comment: 'Deal submitted with proof of payment.'
        }],
        createdAt: serverTimestamp()
      };

      if (editingDeal) {
        await updateDoc(doc(db, 'deals', editingDeal.id), {
          ...dealData,
          status: 'PENDING_MANAGER' as DealStatus,
          currentHandlerRole: 'manager',
          kickbackReason: '', // Clear previous return reason
          managerSignedAt: null, // Reset signature for new approval
          directorSignedAt: null, // Reset signature for new approval
          auditTrail: [
            ...(editingDeal.auditTrail || []),
            {
              action: 'Re-Submitted',
              role: 'agent',
              timestamp: new Date(),
              comment: `Re-submitted with updated TCP: ₱${parseFloat(totalPrice).toLocaleString()}. Corrections applied.`
            }
          ]
        });
      } else {
        await addDoc(collection(db, 'deals'), dealData);
      }
      setIsSubmitOpen(false);
      resetForm();
    } catch (error: any) {
      console.error("Firebase Error:", error);
      alert(`Upload Failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleResubmit = (deal: Deal) => {
    setEditingDeal(deal);
    setClientName(deal.clientName || '');
    setDeveloperNodeId(deal.developerNodeId);
    setTotalPrice(deal.totalContractPrice.toString());
    setIsSubmitOpen(true);
  };

  const resetForm = () => {
    setClientName('');
    setDeveloperNodeId('');
    setTotalPrice('');
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setUploadProgress(0);
    setEditingDeal(null);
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

  const actionRequiredDeals = deduplicateDeals(deals.filter(d => d.status === 'action_required'));
  const activePipelineDeals = deduplicateDeals(deals.filter(d => d.status !== 'action_required'));

  const pendingCommissions = activePipelineDeals
    .filter(d => (d?.status || '').startsWith('PENDING'))
    .reduce((sum, d) => sum + (d.financials?.agentCut || 0), 0);
  
  const approvedUnpaid = activePipelineDeals
    .filter(d => d.status === 'APPROVED_FINAL')
    .reduce((sum, d) => sum + (d.financials?.agentCut || 0), 0);

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-200 -m-4 sm:-m-8">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight">Agent Dashboard</h2>
            <p className="text-slate-400 mt-1">Submit new deals and track your transaction pipeline.</p>
          </div>
          
          <Button 
            onClick={() => setIsSubmitOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold tracking-wide shadow-lg border border-emerald-500/20"
          >
            <Plus className="mr-2 h-4 w-4" /> Submit New Deal
          </Button>
        </div>

        {/* KPI Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-slate-800 border-slate-700 shadow-sm">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-2">Pending Commissions</p>
              <h3 className="text-3xl font-black text-white">₱ {pendingCommissions.toLocaleString()}</h3>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700 shadow-sm">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Approved & Unpaid</p>
              <h3 className="text-3xl font-black text-white">₱ {approvedUnpaid.toLocaleString()}</h3>
            </CardContent>
          </Card>
          <Card className="bg-slate-800 border-slate-700 shadow-sm">
            <CardContent className="p-6">
              <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-2">Total Paid (YTD)</p>
              <h3 className="text-3xl font-black text-white">₱ 0.00</h3>
            </CardContent>
          </Card>
        </div>

        {/* Action Required Column */}
        {actionRequiredDeals.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-bold text-red-500 tracking-tight">Action Required</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {actionRequiredDeals.map((deal) => (
                <div key={deal.id} className="relative">
                  <div className="absolute -inset-1 bg-red-500/20 rounded-2xl blur"></div>
                  <div className="relative">
                    <DealCard 
                      deal={deal} 
                      role="agent" 
                      onResubmit={handleResubmit}
                    />
                    <div className="mt-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg animate-pulse">
                      <p className="text-[10px] font-bold text-red-500 uppercase tracking-wider mb-1">Return Reason</p>
                      <p className="text-sm text-slate-300 italic">"{deal.kickbackReason}"</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Deals Pipeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white tracking-tight">My Pipeline</h3>
            <span className="text-xs text-slate-500 font-mono">{activePipelineDeals.length} active deals</span>
          </div>
          
          {loading ? (
            <div className="text-center py-20 text-slate-500 italic">Syncing with pipeline...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activePipelineDeals.map((deal) => (
                <DealCard 
                  key={deal.id} 
                  deal={deal} 
                  role="agent" 
                  onResubmit={handleResubmit}
                />
              ))}
              {activePipelineDeals.length === 0 && (
                <div className="col-span-full bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-2xl py-20 text-center">
                  <p className="text-slate-500 font-medium italic">No deals submitted yet. Time to close one!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Deal Submission Modal */}
      {isSubmitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
            onClick={() => setIsSubmitOpen(false)}
          ></div>
          <Card className="relative bg-slate-900 border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-200">
            <div className="flex justify-between items-center p-6 border-b border-slate-800">
              <h3 className="text-xl font-bold text-white tracking-tight">
                {editingDeal ? 'Re-Submit Deal' : 'Submit Closed Deal'}
              </h3>
              <button 
                onClick={() => setIsSubmitOpen(false)}
                className="text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitDeal}>
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <Label className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Client Name</Label>
                  <Input 
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="e.g. John Doe" 
                    className="bg-slate-800 border-slate-700 focus:border-emerald-500 focus:ring-emerald-500 text-white" 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Project / Developer</Label>
                  <select 
                    required 
                    value={developerNodeId}
                    onChange={e => setDeveloperNodeId(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 h-11 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none transition-all duration-200"
                  >
                    <option value="" disabled>Select a developer...</option>
                    {developerNodes.length > 0 ? (
                      developerNodes.map(node => (
                        <option key={node.id} value={node.id}>{node.developerName}</option>
                      ))
                    ) : (
                      <>
                        <option value="demo-node-1">AboitizLand (LIMA)</option>
                        <option value="demo-node-2">Century Properties (Phirst)</option>
                        <option value="demo-node-3">Vista Land (Camella)</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Gross Contract Price</Label>
                  <Input 
                    required
                    type="number" 
                    value={totalPrice}
                    onChange={e => setTotalPrice(e.target.value)}
                    placeholder="₱ 0.00" 
                    className="bg-slate-800 border-slate-700 focus:border-emerald-500 focus:ring-emerald-500 text-white font-mono" 
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Attach Proof of Payment</Label>
                  <div className="relative">
                    <input 
                      type="file" 
                      id="file-upload" 
                      className="hidden" 
                      accept="image/*,application/pdf"
                      onChange={(e) => {
                        const selectedFile = e.target.files?.[0] || null;
                        if (selectedFile) {
                          const isPDF = selectedFile.type === 'application/pdf';
                          const isImage = selectedFile.type.startsWith('image/');
                          const maxSize = 2 * 1024 * 1024; // 2MB Limit

                          if (selectedFile.size > maxSize) {
                            toast.error(`File exceeds 2MB limit. Please compress or optimize before uploading.`);
                            e.target.value = ''; // Reset input
                            setFile(null);
                            setPreviewUrl(null);
                            return;
                          }

                          if (previewUrl) URL.revokeObjectURL(previewUrl);
                          setFile(selectedFile);
                          const url = URL.createObjectURL(selectedFile);
                          setPreviewUrl(url);
                        } else {
                          if (previewUrl) URL.revokeObjectURL(previewUrl);
                          setFile(null);
                          setPreviewUrl(null);
                        }
                      }}
                    />
                    <label 
                      htmlFor="file-upload"
                      className="border-2 border-dashed border-slate-700 rounded-xl p-4 flex flex-col items-center justify-center bg-slate-800/50 hover:bg-slate-800 transition-colors cursor-pointer group min-h-[160px] overflow-hidden"
                    >
                      {previewUrl && file ? (
                        <div className="relative w-full h-32 flex items-center justify-center">
                          {file.type === 'application/pdf' ? (
                            <div className="flex flex-col items-center justify-center text-slate-400">
                              <iframe src={previewUrl} className="hidden" title="PDF Probe" />
                              <div className="bg-slate-700/50 p-4 rounded-xl border border-slate-600 flex items-center gap-3">
                                <span className="text-2xl">📄</span>
                                <div className="text-left">
                                  <p className="text-xs font-bold text-white truncate max-w-[200px]">{file.name}</p>
                                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">PDF Document</p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <img src={previewUrl} alt="Preview" className="max-h-full rounded-lg shadow-lg object-contain" />
                          )}
                          <div className="absolute bottom-2 right-2 flex flex-col items-end gap-1">
                            <div className="flex gap-1">
                              <span className="bg-emerald-500 text-[8px] font-black px-1.5 py-0.5 rounded text-white tracking-widest uppercase">Optimized</span>
                              {file.type.startsWith('image/') && <span className="bg-blue-500 text-[8px] font-black px-1.5 py-0.5 rounded text-white tracking-widest uppercase">Compressed</span>}
                            </div>
                            <div className="bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[8px] text-white font-mono truncate max-w-[150px]">
                              {file.name}
                            </div>
                          </div>
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                            <p className="text-white text-xs font-bold uppercase tracking-widest">Change File</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <UploadCloud className="w-8 h-8 mb-3 text-slate-500 group-hover:text-emerald-500 transition-colors" />
                          <p className="text-sm font-bold text-slate-300 mb-1">Click to upload or drag and drop</p>
                          <p className="text-xs text-slate-500 text-center px-4">
                            Max 3MB for PDFs, 5MB for Images. Upload only necessary evidence.
                          </p>
                        </>
                      )}
                    </label>
                    {uploading && (
                      <div className="mt-2 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 animate-pulse" style={{ width: '100%' }}></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="p-6 bg-slate-900/50 border-t border-slate-800 flex justify-end space-x-3">
                <Button 
                  type="button"
                  variant="ghost"
                  onClick={() => setIsSubmitOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 shadow-md">
                  {uploading ? 'Uploading...' : (editingDeal ? 'Re-Submit to Pipeline' : 'Submit to Pipeline')}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
