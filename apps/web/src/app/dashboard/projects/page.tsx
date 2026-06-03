'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import { apiHelpers } from '@/lib/api';
import { Plus, FolderKanban, Users, CheckSquare, MoreHorizontal, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'text-[#34d399] bg-[#34d399]/10',
  ON_HOLD: 'text-[#fbbf24] bg-[#fbbf24]/10',
  COMPLETED: 'text-[#38bdf8] bg-[#38bdf8]/10',
  ARCHIVED: 'text-[#606080] bg-white/[0.05]',
};

export default function ProjectsPage() {
  const { currentOrgId } = useAuthStore();
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', color: '#6c63ff' });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', currentOrgId],
    queryFn: () => apiHelpers.projects.list(currentOrgId!).then(r => r.data.data),
    enabled: !!currentOrgId,
  });

  const createMutation = useMutation({
    mutationFn: () => apiHelpers.projects.create(currentOrgId!, newProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', currentOrgId] });
      toast.success('Project created!');
      setShowCreate(false);
      setNewProject({ name: '', description: '', color: '#6c63ff' });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create project'),
  });

  const COLORS = ['#6c63ff', '#38bdf8', '#34d399', '#f472b6', '#fbbf24', '#f87171', '#a78bfa'];

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#f0f0ff]">Projects</h2>
          <p className="text-[#606080] text-sm mt-0.5">
            {projects?.length || 0} active project{projects?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#6c63ff] hover:bg-[#5b52e0] text-white text-sm font-medium rounded-lg transition-all shadow-[0_0_20px_rgba(108,99,255,0.3)]"
        >
          <Plus size={15} />
          New Project
        </button>
      </div>

      {/* Create form */}
      {showCreate && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#13131e] border border-[#6c63ff]/30 rounded-xl p-5 mb-6"
        >
          <h3 className="font-display font-semibold text-[#f0f0ff] mb-4 text-sm">New Project</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Project name *"
              value={newProject.name}
              onChange={e => setNewProject(p => ({ ...p, name: e.target.value }))}
              autoFocus
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newProject.description}
              onChange={e => setNewProject(p => ({ ...p, description: e.target.value }))}
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-[#f0f0ff] placeholder:text-[#606080] text-sm outline-none focus:border-[#6c63ff]/50 transition-colors"
            />
            <div>
              <label className="text-xs text-[#606080] mb-2 block">Color</label>
              <div className="flex gap-2">
                {COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewProject(p => ({ ...p, color }))}
                    className={cn(
                      'w-6 h-6 rounded-full border-2 transition-all',
                      newProject.color === color ? 'border-white scale-110' : 'border-transparent',
                    )}
                    style={{ background: color }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                onClick={() => createMutation.mutate()}
                disabled={!newProject.name.trim() || createMutation.isPending}
                className="px-4 py-2 bg-[#6c63ff] hover:bg-[#5b52e0] disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-all"
              >
                Create Project
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-[#a0a0c0] hover:text-[#f0f0ff] text-sm transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Projects grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-44 rounded-xl" />
          ))}
        </div>
      ) : projects?.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project: any, i: number) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={`/dashboard/projects/${project.id}`}
                className="block bg-[#13131e] border border-white/[0.07] rounded-xl p-5 hover:border-white/[0.14] transition-all group hover:-translate-y-0.5"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: `${project.color}20`, border: `1px solid ${project.color}30` }}
                    >
                      {project.icon || '📁'}
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-[#f0f0ff] text-sm group-hover:text-[#a78bfa] transition-colors">
                        {project.name}
                      </h3>
                      {project.client && (
                        <p className="text-[11px] text-[#606080]">{project.client.name}</p>
                      )}
                    </div>
                  </div>
                  <span className={cn(
                    'text-[10px] px-2 py-0.5 rounded-full font-medium',
                    STATUS_COLORS[project.status] || 'text-[#606080]',
                  )}>
                    {project.status}
                  </span>
                </div>

                {project.description && (
                  <p className="text-xs text-[#606080] mb-4 line-clamp-2 leading-relaxed">
                    {project.description}
                  </p>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 text-xs text-[#606080]">
                  <span className="flex items-center gap-1.5">
                    <CheckSquare size={12} className="text-[#38bdf8]" />
                    {project._count?.tasks || 0} tasks
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users size={12} className="text-[#a78bfa]" />
                    {project.members?.length || 0} members
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.random() * 70 + 20}%`,
                        background: project.color || '#6c63ff',
                      }}
                    />
                  </div>
                </div>

                {/* Members avatars */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex">
                    {project.members?.slice(0, 4).map((m: any, idx: number) => (
                      <div
                        key={m.user.id}
                        className="w-6 h-6 rounded-full bg-gradient-to-br from-[#6c63ff] to-[#38bdf8] border-2 border-[#13131e] flex items-center justify-center text-[9px] font-bold text-white"
                        style={{ marginLeft: idx > 0 ? '-6px' : 0 }}
                        title={m.user.name}
                      >
                        {m.user.name?.charAt(0)}
                      </div>
                    ))}
                    {(project.members?.length || 0) > 4 && (
                      <div className="w-6 h-6 rounded-full bg-white/[0.08] border-2 border-[#13131e] flex items-center justify-center text-[9px] text-[#a0a0c0] -ml-1.5">
                        +{project.members.length - 4}
                      </div>
                    )}
                  </div>
                  <ArrowRight size={14} className="text-[#606080] group-hover:text-[#a78bfa] group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <div className="w-16 h-16 rounded-2xl bg-[#6c63ff]/10 border border-[#6c63ff]/20 flex items-center justify-center text-3xl mx-auto mb-4">
            📁
          </div>
          <h3 className="font-display font-semibold text-[#f0f0ff] mb-2">No projects yet</h3>
          <p className="text-[#606080] text-sm mb-6">Create your first project to get started</p>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6c63ff] hover:bg-[#5b52e0] text-white text-sm font-medium rounded-lg transition-all"
          >
            <Plus size={15} />
            Create Project
          </button>
        </div>
      )}
    </div>
  );
}
