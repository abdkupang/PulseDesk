'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiHelpers } from '@/lib/api';

export function ProjectsOverview({ orgId }: { orgId?: string | null }) {
  const { data, isLoading } = useQuery({
    queryKey: ['projects', orgId],
    queryFn: () => apiHelpers.projects.list(orgId!).then(r => r.data.data),
    enabled: !!orgId,
  });

  const projects = data?.slice(0, 5) || [];

  return (
    <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.07]">
        <h3 className="font-display font-semibold text-[#f0f0ff] text-sm">Active Projects</h3>
        <Link href="/dashboard/projects" className="text-xs text-[#6c63ff] hover:text-[#a78bfa] flex items-center gap-1 transition-colors">
          All <ArrowRight size={12} />
        </Link>
      </div>

      <div className="divide-y divide-white/[0.04]">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="px-5 py-3 space-y-2">
              <div className="skeleton h-3 w-3/4 rounded" />
              <div className="skeleton h-1.5 w-full rounded" />
            </div>
          ))
        ) : projects.map((project: any) => {
          const done = project._count?.tasks || 0;
          const total = (project._count?.tasks || 0) + 3; // approximate
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;

          return (
            <Link
              key={project.id}
              href={`/dashboard/projects/${project.id}`}
              className="block px-5 py-3 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: project.color || '#6c63ff' }}
                  />
                  <span className="text-sm text-[#f0f0ff] truncate">{project.name}</span>
                </div>
                <span className="text-xs text-[#606080]">{pct}%</span>
              </div>
              <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${pct}%`,
                    background: project.color || '#6c63ff',
                  }}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
