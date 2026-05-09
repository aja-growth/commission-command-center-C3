import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';

interface RevisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export function RevisionModal({ isOpen, onClose, onSubmit }: RevisionModalProps) {
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    if (!reason.trim()) return;
    onSubmit(reason);
    setReason('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] bg-slate-900 border-slate-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Request Revision</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason" className="text-slate-400">
              Please specify the reason for return. This will be visible to the agent.
            </Label>
            <textarea
              id="reason"
              className="w-full min-h-[120px] p-3 rounded-lg bg-slate-800 border-slate-700 text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all resize-none"
              placeholder="e.g., Proof of payment is blurry, please re-upload."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!reason.trim()}
            className="bg-red-600 hover:bg-red-700 text-white font-bold"
          >
            Confirm & Kickback
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
