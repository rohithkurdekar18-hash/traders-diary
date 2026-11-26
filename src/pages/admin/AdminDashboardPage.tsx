import React from 'react';
import {
  ShieldCheck,
  Users,
  CreditCard,
  Activity,
  CheckCircle2,
  Database,
  Lock,
} from 'lucide-react';
import { Card, CardTitle, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export const AdminDashboardPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-emerald-400" /> SaaS Admin & Platform Console
          </h1>
          <p className="text-xs text-slate-400">
            System administration, user metrics, subscription tiers, and audit logging
          </p>
        </div>
        <Badge variant="profit" size="md">
          ADMIN SECURE ACCESS
        </Badge>
      </div>

      {/* Admin KPI Matrix */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">REGISTERED TRADERS</span>
            <Users className="h-4 w-4 text-blue-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white">1,420</p>
          <p className="text-[10px] text-emerald-400">+18% this month</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">ACTIVE PRO & ELITE</span>
            <CreditCard className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-400">485</p>
          <p className="text-[10px] text-slate-500">34.1% SaaS conversion</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">EXECUTION AUDITS</span>
            <Activity className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white">42,890</p>
          <p className="text-[10px] text-slate-500">Total journal logs</p>
        </Card>

        <Card className="p-4 space-y-1.5 border-slate-800 bg-slate-900/90">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-400">SYSTEM HEALTH</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-400">99.98%</p>
          <p className="text-[10px] text-slate-500">Zero downtime reported</p>
        </Card>
      </div>

      {/* Subscription Plans & Feature Gates */}
      <Card className="p-5 border-slate-800 bg-slate-900/90 space-y-4">
        <CardTitle>SaaS Plan Entitlement Architecture</CardTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
          {/* FREE PLAN */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white text-sm">FREE TIER</h4>
              <Badge variant="outline" size="sm">$0 / mo</Badge>
            </div>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li>• Single Trading Account</li>
              <li>• Basic Trade Journal</li>
              <li>• Basic KPI Analytics</li>
              <li>• 30-Day History</li>
            </ul>
          </div>

          {/* PRO PLAN */}
          <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-blue-300 text-sm">PRO TIER</h4>
              <Badge variant="info" size="sm">$29 / mo</Badge>
            </div>
            <ul className="space-y-1.5 text-slate-300 text-xs">
              <li>• Unlimited Trading Accounts</li>
              <li>• Full Journal & Calendar</li>
              <li>• Advanced Risk Desk & Sizing</li>
              <li>• CSV Import & PDF Reports</li>
              <li>• Unlimited History</li>
            </ul>
          </div>

          {/* ELITE PLAN */}
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-emerald-300 text-sm">ELITE TIER</h4>
              <Badge variant="profit" size="sm">$79 / mo</Badge>
            </div>
            <ul className="space-y-1.5 text-slate-300 text-xs">
              <li>• All Pro Tier Capabilities</li>
              <li>• AI Trading Assistant Integration</li>
              <li>• Backtesting Research Lab</li>
              <li>• Institutional Expectancy Models</li>
              <li>• Priority Dedicated Support</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};
