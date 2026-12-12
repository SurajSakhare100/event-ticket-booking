import {
  CalendarDays,
  ChevronDown,
  Folder,
  LayoutGrid,
  LogOut,
  Search,
  Settings2,
  Ticket,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/formatters";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  { label: "Concerts", value: "concert" },
  { label: "Conferences", value: "conference" },
  { label: "Sports", value: "sports" },
  { label: "Theatre", value: "theatre" },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [quickSearch, setQuickSearch] = useState("");
  const activeCategory = searchParams.get("category") || "";

  const handleQuickSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/?name=${encodeURIComponent(q)}` : "/");
    onClose();
  };

  const handleCategoryClick = (category: string) => {
    navigate(`/?category=${encodeURIComponent(category)}`);
    onClose();
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
      isActive
        ? "border border-[#E7E9EE] bg-white font-medium text-[#111318] shadow-xs"
        : "border border-transparent text-[#4B5563] hover:bg-[#F3F4F6]/80 hover:text-[#111318]"
    }`;

  const content = (
    <aside className="flex h-full w-64 flex-col justify-between border-r border-[#E7E9EE] bg-white px-4 py-5">
      <div className="space-y-5">
        {/* Brand Wordmark */}
        <div className="flex items-center justify-between px-1">
          <button
            type="button"
            onClick={() => {
              navigate("/");
              onClose();
            }}
            className="flex items-center gap-2 text-left"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111318] text-white">
              <Ticket className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#111318]">
              EventShift
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* User Profile Card */}
        {user && (
          <div className="flex items-center justify-between rounded-xl border border-[#E7E9EE] bg-[#FCFCFD] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#A78BFA] text-xs font-semibold text-white">
                {getInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-[#8A92A0]">
                  {isAdmin ? "Administrator" : "Customer"}
                </p>
                <p className="truncate text-xs font-semibold text-[#111318]">
                  {user.name}
                </p>
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
          </div>
        )}

        {/* Quick Search */}
        <form onSubmit={handleQuickSearch} className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#9CA3AF]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full rounded-xl bg-[#F3F4F6] py-2 pr-3 pl-9 text-xs text-[#111318] placeholder:text-[#8A92A0] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7C4DFF]/20"
          />
        </form>

        {/* Primary Navigation */}
        <nav className="space-y-1">
          <NavLink to="/" end className={navLinkClass} onClick={onClose}>
            <LayoutGrid className="h-4 w-4" strokeWidth={1.6} />
            <span>Upcoming Events</span>
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass} onClick={onClose}>
            <CalendarDays className="h-4 w-4" strokeWidth={1.6} />
            <span>My Bookings</span>
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass} onClick={onClose}>
              <Settings2 className="h-4 w-4" strokeWidth={1.6} />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        {/* Secondary Categories Group (matching "Materials" in style guide) */}
        <div className="border-t border-[#F1F3F5] pt-4">
          <p className="px-3 pb-2 text-[11px] font-medium text-[#8A92A0]">
            Categories
          </p>
          <div className="space-y-1">
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? "bg-[#EDE9FE]/70 font-semibold text-[#6D28D9]"
                      : "text-[#4B5563] hover:bg-[#F3F4F6]/80 hover:text-[#111318]"
                  }`}
                >
                  <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Logout */}
      <div className="border-t border-[#F1F3F5] pt-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-[#6B7280] transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.6} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop static rail */}
      <div className="hidden lg:block lg:shrink-0">{content}</div>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
