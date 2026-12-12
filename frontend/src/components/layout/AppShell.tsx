import { Menu, Sun } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { formatTodayBanner } from "../../utils/formatters";
import { Sidebar } from "./Sidebar";

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F6F8] text-[#111318]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between border-b border-[#E7E9EE]/80 bg-[#F5F6F8]/95 px-4 py-4 backdrop-blur-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-[#E7E9EE] bg-white p-2 text-[#111318] shadow-2xs hover:bg-[#F3F4F6] lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <div className="flex items-center gap-2.5">
              <Sun className="h-5 w-5 text-[#4B5563]" strokeWidth={1.6} />
              <h1 className="text-lg font-semibold tracking-tight text-[#111318] sm:text-xl">
                {formatTodayBanner()}
              </h1>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
