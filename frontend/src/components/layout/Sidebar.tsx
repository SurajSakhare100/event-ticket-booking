import {
  CalendarDays,
  ChevronsUpDown,
  Database,
  Folder,
  LayoutGrid,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  Settings2,
  Ticket,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { eventsService } from "../../services/events.service";
import { getInitials } from "../../utils/formatters";
import { SettingsModal } from "./SettingsModal";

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
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [quickSearch, setQuickSearch] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const activeCategory = searchParams.get("category") || "";

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [profileMenuOpen]);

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

  const handleReloadData = () => {
    window.dispatchEvent(new CustomEvent("eventshift:reload"));
    setProfileMenuOpen(false);
    toast.success("Data reloaded", "Synced latest events and booking inventory.");
  };

  const handleSeedSampleEvents = async () => {
    if (!isAdmin) {
      setProfileMenuOpen(false);
      toast.info(
        "Admin account required",
        "Sign in with admin@eventhub.com to seed new events."
      );
      return;
    }

    setIsSeeding(true);
    try {
      const stamp = Date.now().toString().slice(-4);
      const dayMs = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const samples = [
        {
          eventCode: `EVT-LIVE-${stamp}A`,
          name: "Neon Rooftop Electronic Set",
          venue: "Skyline Deck, Bengaluru",
          category: "concert",
          dateTime: new Date(now + 4 * dayMs).toISOString(),
          ticketPrice: 1299,
          seatsAvailable: 75,
        },
        {
          eventCode: `EVT-LIVE-${stamp}B`,
          name: "Clean Architecture Workshop",
          venue: "WeWork Galaxy, Bengaluru",
          category: "conference",
          dateTime: new Date(now + 8 * dayMs).toISOString(),
          ticketPrice: 1899,
          seatsAvailable: 40,
        },
      ];

      await Promise.all(samples.map((payload) => eventsService.create(payload)));
      window.dispatchEvent(new CustomEvent("eventshift:reload"));
      setProfileMenuOpen(false);
      toast.success(
        "Sample events seeded",
        "Added 2 fresh upcoming events to the calendar."
      );
    } catch {
      toast.error("Unable to seed events", "Please try again in a moment.");
    } finally {
      setIsSeeding(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
      isActive
        ? "border border-[#E7E9EE] bg-white font-medium text-[#111318] shadow-xs"
        : "border border-transparent text-[#4B5563] hover:bg-[#F3F4F6]/80 hover:text-[#111318]"
    }`;

  const content = (
    <aside className="flex h-full w-64 flex-col justify-between border-r border-[#E7E9EE] bg-white px-4 py-5">
      <div className="space-y-5 overflow-y-auto pr-0.5">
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

        {/* Secondary Categories Group */}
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

      {/* Bottom User Profile & Dropdown Menu */}
      {user && (
        <div ref={profileMenuRef} className="relative border-t border-[#F1F3F5] pt-3">
          {profileMenuOpen && (
            <div className="absolute right-0 bottom-full left-0 z-30 mb-2 rounded-2xl border border-[#E7E9EE] bg-white p-1.5 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  setSettingsOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#111318] transition-colors hover:bg-[#F3F4F6]"
              >
                <Settings className="h-3.5 w-3.5 text-[#6B7280]" />
                <span>Settings</span>
              </button>

              <button
                type="button"
                onClick={handleReloadData}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#111318] transition-colors hover:bg-[#F3F4F6]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#7C4DFF]" />
                <span>Reload Data</span>
              </button>

              <button
                type="button"
                disabled={isSeeding}
                onClick={() => void handleSeedSampleEvents()}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#111318] transition-colors hover:bg-[#F3F4F6] disabled:opacity-50"
              >
                <Database className="h-3.5 w-3.5 text-emerald-600" />
                <span>{isSeeding ? "Seeding..." : "Seed Sample Events"}</span>
              </button>

              <div className="my-1 border-t border-[#F1F3F5]" />

              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  logout();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            aria-expanded={profileMenuOpen}
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-[#E7E9EE] bg-[#FCFCFD] px-3 py-2.5 text-left transition-colors hover:border-[#D5D9E2] hover:bg-white"
          >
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
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
          </button>
        </div>
      )}

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </aside>
  );

  return (
    <>
      {/* Desktop fixed full-height rail */}
      <div className="hidden h-full lg:block lg:shrink-0">{content}</div>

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
