import React, { useState } from 'react';
import {
  Wallet,
  Plus,
  Building,
  CheckCircle2,
  Trash2,
  Edit2,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { useAccountStore } from '../../store/accountStore';
import { formatCurrency } from '../../lib/utils';

export const AccountsPage: React.FC = () => {
  const { accounts, selectedAccountId, setSelectedAccount, createAccount, deleteAccount } = useAccountStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Account form state
  const [accountName, setAccountName] = useState('');
  const [broker, setBroker] = useState('');
  const [accountType, setAccountType] = useState<'trading' | 'margin' | 'cash' | 'investing' | 'prop_firm' | 'demo'>('margin');
  const [initialBalance, setInitialBalance] = useState<number>(25000);
  const [currency, setCurrency] = useState('USD');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName || !broker) return;

    await createAccount({
      account_name: accountName,
      broker,
      account_type: accountType,
      initial_balance: Number(initialBalance),
      current_balance: Number(initialBalance),
      currency,
      is_default: accounts.length === 0,
      is_archived: false,
      description,
    });

    setIsModalOpen(false);
    setAccountName('');
    setBroker('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            Trading Accounts & Brokers
          </h1>
          <p className="text-xs text-slate-600">
            Manage segregated broker portfolios, prop firm accounts, and capital balances
          </p>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} className="text-xs font-bold bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white">
          <Plus className="h-3.5 w-3.5 mr-1" /> Add Trading Account
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.map((acc) => {
          const isSelected = acc.id === selectedAccountId;
          return (
            <Card
              key={acc.id}
              className={`p-5 flex flex-col justify-between space-y-4 transition-all ${
                isSelected
                  ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
                  : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{acc.account_name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Building className="h-3 w-3 text-slate-400" /> {acc.broker}
                    </p>
                  </div>
                  <Badge variant="outline" size="sm" className="uppercase text-[10px]">
                    {acc.account_type}
                  </Badge>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Current Balance</span>
                  <p className="text-xl font-bold font-mono text-emerald-600">
                    {formatCurrency(acc.current_balance, acc.currency)}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Starting: {formatCurrency(acc.initial_balance, acc.currency)}
                  </p>
                </div>

                {acc.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {acc.description}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <Button
                  variant={isSelected ? 'profit' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedAccount(acc.id)}
                  className="text-xs"
                >
                  {isSelected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Active Account
                    </>
                  ) : (
                    'Select as Active'
                  )}
                </Button>

                {accounts.length > 1 && (
                  <button
                    onClick={() => deleteAccount(acc.id)}
                    className="text-slate-400 hover:text-red-600 transition-colors p-1"
                    title="Delete Account"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Account Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Trading Account"
        description="Link a new broker account or prop firm challenge to your journal"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="Account Name"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="e.g. Thinkorswim Futures, Zerodha Equity"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Broker / Platform"
              value={broker}
              onChange={(e) => setBroker(e.target.value)}
              placeholder="e.g. Interactive Brokers"
              required
            />
            <Select
              label="Account Type"
              value={accountType}
              onChange={(e) => setAccountType(e.target.value as any)}
            >
              <option value="margin">Margin Account</option>
              <option value="cash">Cash Account</option>
              <option value="trading">Day Trading</option>
              <option value="prop_firm">Prop Firm Challenge</option>
              <option value="investing">Long-term Investment</option>
              <option value="demo">Paper / Demo</option>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Initial Capital"
              type="number"
              value={initialBalance}
              onChange={(e) => setInitialBalance(Number(e.target.value))}
              required
            />
            <Select
              label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Primary use case or parameters for this account"
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <Button type="submit" variant="primary" size="sm">
              Create Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
