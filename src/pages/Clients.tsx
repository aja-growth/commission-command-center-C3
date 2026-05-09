import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { ChevronLeft, Mail, Search, Users, Phone, MessageSquare, ArrowRightLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Brokerage } from '../types';

const DUMMY_DEPLOYMENTS = [
  { id: '1', school: 'AMA Makati', destination: 'AMA Makati EK', schedule: 'TBD', status: 'LIVE' }
];

export default function Clients() {
  const [selectedAccount, setSelectedAccount] = useState<null | any>(null);
  const [subAccounts, setSubAccounts] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'brokerages'), (snapshot) => {
      const accounts: any[] = [];
      snapshot.forEach((doc) => {
        accounts.push({ id: doc.id, ...doc.data() });
      });
      setSubAccounts(accounts);
    }, (error) => {
      console.error("Error fetching brokerages: ", error);
    });

    return () => unsubscribe();
  }, []);

  if (selectedAccount) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col mb-8 mt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            EXECUTIVE COMMAND &gt; SUB-ACCOUNTS
          </div>
          <div className="flex items-start space-x-4">
            <Button 
              variant="outline" 
              size="icon" 
              className="mt-1"
              onClick={() => setSelectedAccount(null)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{selectedAccount.name || selectedAccount.id}</h1>
              <div className="flex items-center text-slate-500 dark:text-slate-400 mt-1">
                <Mail className="w-4 h-4 mr-1.5" />
                <span className="text-sm">{selectedAccount.adminEmail}</span>
              </div>
            </div>
          </div>
        </div>

        <Card className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Client Deployments (1)</h2>
          </div>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 font-bold tracking-wider">
                  <tr>
                    <th className="px-6 py-4">SCHOOL / CLIENT</th>
                    <th className="px-6 py-4">TOUR DESTINATION</th>
                    <th className="px-6 py-4">SCHEDULE</th>
                    <th className="px-6 py-4">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700 bg-white dark:bg-slate-800">
                  {DUMMY_DEPLOYMENTS.map((dep) => (
                    <tr key={dep.id} className="hover:bg-slate-50 dark:hover:bg-slate-700">
                      <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">{dep.school}</td>
                      <td className="px-6 py-4">{dep.destination}</td>
                      <td className="px-6 py-4">{dep.schedule}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 tracking-wider">
                          {dep.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col mb-8 mt-2">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          EXECUTIVE COMMAND &gt; SUB-ACCOUNTS
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Sub-Accounts</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Manage Tour Operators and their client hierarchy.</p>
          </div>
          <div className="relative w-full md:w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              type="text" 
              placeholder="Search accounts..." 
              className="pl-9 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {subAccounts.map((account) => {
          const displayName = account.name || account.id;
          return (
            <Card key={account.id} className="bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="flex flex-col md:flex-row">
                {/* Left Column (Identity) */}
                <div className="p-6 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50/50 md:w-1/3 flex flex-col justify-center">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xl shrink-0">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{displayName}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{account.adminEmail}</p>
                    </div>
                  </div>
                  {(account.companyAddress || account.officeLandline || account.adminMobileNumber) && (
                    <div className="space-y-2 mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {account.companyAddress && (
                        <p className="line-clamp-2">{account.companyAddress}</p>
                      )}
                      {(account.officeLandline || account.adminMobileNumber) && (
                        <p className="flex items-center">
                          <Phone className="w-3.5 h-3.5 mr-2 text-slate-400" />
                          {account.officeLandline || account.adminMobileNumber}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Grid (Telemetry Shell) */}
                <div className="p-6 md:w-2/3 flex flex-col justify-between">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center text-slate-500 dark:text-slate-400 mb-2">
                        <Users className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase tracking-wider">Active Users</span>
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center text-slate-500 dark:text-slate-400 mb-2">
                        <Phone className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase tracking-wider">Calls</span>
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center text-slate-500 dark:text-slate-400 mb-2">
                        <Mail className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase tracking-wider">Emails</span>
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-100 dark:border-slate-700">
                      <div className="flex items-center text-slate-500 dark:text-slate-400 mb-2">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        <span className="text-xs font-semibold uppercase tracking-wider">Texts</span>
                      </div>
                      <div className="text-2xl font-bold text-slate-900 dark:text-white">0</div>
                    </div>
                  </div>

                  {/* Footer Action */}
                  <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-700">
                    <Button 
                      variant="default"
                      className="bg-slate-900 hover:bg-slate-800 text-white font-medium"
                      onClick={() => setSelectedAccount(account)}
                    >
                      <ArrowRightLeft className="w-4 h-4 mr-2" />
                      Switch to Sub-Account
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
        {subAccounts.length === 0 && (
          <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
            <h3 className="text-lg font-medium text-slate-900 dark:text-white">No sub-accounts found</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Provision a new agency to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
