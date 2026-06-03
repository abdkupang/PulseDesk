'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { apiHelpers } from '@/lib/api';
import { Plus, FileText, DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_STYLES: Record<string, { label: string; class: string }> = {
  DRAFT:     { label: 'Draft',   class: 'text-[#606080] bg-white/[0.06]' },
  SENT:      { label: 'Sent',    class: 'text-[#38bdf8] bg-[#38bdf8]/10' },
  PAID:      { label: 'Paid',    class: 'text-[#34d399] bg-[#34d399]/10' },
  OVERDUE:   { label: 'Overdue', class: 'text-[#f87171] bg-[#f87171]/10' },
  CANCELLED: { label: 'Cancelled', class: 'text-[#606080] bg-white/[0.05]' },
};

export default function InvoicesPage() {
  const { currentOrgId } = useAuthStore();
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('');

  const { data: invoices, isLoading } = useQuery({
    queryKey: ['invoices', currentOrgId, filterStatus],
    queryFn: () =>
      apiHelpers.invoices.list(currentOrgId!, filterStatus ? { status: filterStatus } : {})
        .then(r => r.data.data),
    enabled: !!currentOrgId,
  });

  const { data: analytics } = useQuery({
    queryKey: ['invoices-analytics', currentOrgId],
    queryFn: () => apiHelpers.invoices.analytics(currentOrgId!).then(r => r.data.data),
    enabled: !!currentOrgId,
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: string) => apiHelpers.invoices.markPaid(currentOrgId!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success('Invoice marked as paid!');
    },
  });

  const totalPaid = analytics?.byStatus?.find((s: any) => s.status === 'PAID')?._sum?.total || 0;
  const totalPending = analytics?.byStatus?.find((s: any) => s.status === 'SENT')?._sum?.total || 0;
  const totalOverdue = analytics?.byStatus?.find((s: any) => s.status === 'OVERDUE')?._sum?.total || 0;

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#f0f0ff]">Invoices</h2>
          <p className="text-[#606080] text-sm mt-0.5">{invoices?.length || 0} invoices total</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 bg-[#6c63ff] hover:bg-[#5b52e0] text-white text-sm font-medium rounded-lg transition-all shadow-[0_0_20px_rgba(108,99,255,0.3)]"
        >
          <Plus size={15} />
          New Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Paid', value: `$${totalPaid.toLocaleString()}`, icon: CheckCircle, color: 'text-[#34d399] bg-[#34d399]/10' },
          { label: 'Pending', value: `$${totalPending.toLocaleString()}`, icon: Clock, color: 'text-[#fbbf24] bg-[#fbbf24]/10' },
          { label: 'Overdue', value: `$${totalOverdue.toLocaleString()}`, icon: AlertCircle, color: 'text-[#f87171] bg-[#f87171]/10' },
        ].map((stat) => (
          <div key={stat.label} className="bg-[#13131e] border border-white/[0.07] rounded-xl p-4 flex items-center gap-4">
            <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0', stat.color)}>
              <stat.icon size={18} />
            </div>
            <div>
              <p className="text-[#606080] text-xs mb-0.5">{stat.label}</p>
              <p className="font-display font-bold text-[#f0f0ff] text-lg">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-5 bg-[#0f0f18] rounded-lg p-1 w-fit border border-white/[0.06]">
        {['', 'DRAFT', 'SENT', 'PAID', 'OVERDUE'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={cn(
              'px-4 py-1.5 rounded-md text-sm transition-all',
              filterStatus === status
                ? 'bg-[#1a1a28] text-[#f0f0ff] shadow-sm'
                : 'text-[#606080] hover:text-[#a0a0c0]',
            )}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
        <div className="grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 px-5 py-3 border-b border-white/[0.05] text-xs text-[#606080] font-medium uppercase tracking-wider">
          <span>Invoice</span>
          <span>Client</span>
          <span>Amount</span>
          <span>Due Date</span>
          <span>Status</span>
        </div>

        <div className="divide-y divide-white/[0.04]">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-5 py-4 grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 items-center">
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="skeleton h-4 rounded" />
                ))}
              </div>
            ))
          ) : invoices?.length ? (
            invoices.map((invoice: any, i: number) => (
              <motion.div
                key={invoice.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="px-5 py-4 grid grid-cols-[1fr_1fr_auto_auto_auto] gap-4 items-center hover:bg-white/[0.02] transition-colors group"
              >
                <div>
                  <p className="text-sm font-medium text-[#f0f0ff]">{invoice.number}</p>
                  <p className="text-xs text-[#606080] truncate">{invoice.title}</p>
                </div>
                <div>
                  <p className="text-sm text-[#a0a0c0]">{invoice.client?.name}</p>
                  <p className="text-xs text-[#606080]">{invoice.client?.company}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-[#f0f0ff]">
                    ${invoice.total.toLocaleString()}
                  </p>
                  <p className="text-xs text-[#606080]">{invoice.currency}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#a0a0c0]">
                    {invoice.dueDate
                      ? format(new Date(invoice.dueDate), 'MMM d, yyyy')
                      : '—'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-[11px] px-2.5 py-1 rounded-full font-medium',
                    STATUS_STYLES[invoice.status]?.class || 'text-[#606080]',
                  )}>
                    {STATUS_STYLES[invoice.status]?.label}
                  </span>
                  {invoice.status === 'SENT' && (
                    <button
                      onClick={() => markPaidMutation.mutate(invoice.id)}
                      className="opacity-0 group-hover:opacity-100 text-[10px] text-[#34d399] hover:text-[#34d399]/80 transition-all"
                    >
                      Mark paid
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="py-16 text-center text-[#606080] text-sm">
              No invoices found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
