export default function ClientsPage() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-[#f0f0ff]">Clients</h1>
        <p className="text-[#606080] text-sm mt-1">Manage your clients and organizations.</p>
      </div>
      <div className="bg-[#13131e] border border-white/[0.07] rounded-xl p-12 text-center flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-[#6c63ff]/10 flex items-center justify-center text-3xl mb-4">
          👥
        </div>
        <h3 className="text-[#f0f0ff] font-medium mb-2">Coming Soon</h3>
        <p className="text-[#a0a0c0] text-sm max-w-sm">
          Client management interface is currently under construction.
        </p>
      </div>
    </div>
  );
}
