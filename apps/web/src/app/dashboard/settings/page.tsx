'use client';

import { useAuthStore } from '@/store/auth.store';

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f0ff]">Settings</h1>
        <p className="text-[#606080] text-sm mt-1">Manage your account and profile preferences.</p>
      </div>

      <div className="bg-[#13131e] border border-white/[0.07] rounded-xl overflow-hidden">
        <div className="p-6 border-b border-white/[0.07]">
          <h2 className="text-lg font-medium text-[#f0f0ff]">Profile Information</h2>
          <p className="text-sm text-[#606080] mt-1">Update your photo and personal details.</p>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#6c63ff] to-[#8b5cf6] flex items-center justify-center text-2xl font-bold text-white shadow-lg">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <button className="px-4 py-2 bg-white/[0.04] border border-white/[0.08] rounded-lg text-sm text-[#f0f0ff] hover:bg-white/[0.08] transition-colors">
                Change Avatar
              </button>
              <p className="text-xs text-[#606080] mt-2">JPG, GIF or PNG. 1MB max.</p>
            </div>
          </div>

          <hr className="border-white/[0.07]" />

          {/* Form */}
          <form className="space-y-4 max-w-xl" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Full Name</label>
                <input
                  type="text"
                  defaultValue={user?.name}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/60 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs text-[#606080] mb-1.5">Email Address</label>
                <input
                  type="email"
                  defaultValue={user?.email}
                  disabled
                  className="w-full bg-white/[0.02] border border-white/[0.04] rounded-lg px-4 py-2.5 text-[#606080] text-sm outline-none cursor-not-allowed"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-xs text-[#606080] mb-1.5">Bio</label>
              <textarea
                rows={3}
                defaultValue={user?.bio}
                placeholder="Write a few sentences about yourself..."
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-4 py-2.5 text-[#f0f0ff] text-sm outline-none focus:border-[#6c63ff]/60 transition-colors resize-none"
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button className="px-6 py-2 bg-[#6c63ff] hover:bg-[#5b52e0] text-white rounded-lg text-sm font-medium transition-colors shadow-[0_0_20px_rgba(108,99,255,0.3)]">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
