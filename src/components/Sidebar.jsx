
import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Images,
  Tv,
  FileUser,
  Clapperboard,
  LogOut,
  Globe,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const menuItems = [
  { name: "Home", path: "/", icon: LayoutDashboard },
  { name: "Profile", path: "/profile", icon: UserRound },
  { name: "Gallery", path: "/gallery", icon: Images },
  { name: "Serials", path: "/serials", icon: Tv },
  { name: "Biodata", path: "/biodata", icon: FileUser },
  { name: "Experience", path: "/experience", icon: Clapperboard },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const difference = currentScrollY - lastScrollY.current;

        if (currentScrollY < 50) {
          setVisible(true);
        } else if (difference > 5) {
          setVisible(false);
        } else if (difference < -5) {
          setVisible(true);
        }

        lastScrollY.current = currentScrollY;
        ticking = false;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem("adminToken");
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <>
      {/* Simple Top Header */}
      <header
        className={`fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl transition-transform duration-300 ease-in-out ${
          visible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles size={19} />
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                Admin<span className="text-indigo-600"> Sima</span>
              </h1>
              <p className="text-[9px] font-medium uppercase tracking-[1.5px] text-slate-400">
                Workspace
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <a
              href={import.meta.env.VITE_PUBLIC_SITE_URL || "/"}
              target="_blank"
              rel="noreferrer"
              aria-label="View Website"
              className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
            >
              <Globe size={16} />
              <span className="hidden sm:inline">Website</span>
            </a>

            <button
              onClick={logout}
              className="flex h-9 items-center gap-2 rounded-lg bg-red-50 px-3 text-xs font-semibold text-red-500 transition hover:bg-red-100"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Simple Floating Bottom Navigation */}
      <nav
        className={`fixed bottom-3 left-1/2 z-50 w-[calc(100%-20px)] max-w-[560px] -translate-x-1/2 transition-all duration-300 ease-in-out sm:bottom-5 ${
          visible
            ? "translate-y-0 opacity-100"
            : "translate-y-[150%] opacity-0 pointer-events-none"
        }`}
      >
        <div className="grid grid-cols-6 gap-1 rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-2">
          {menuItems.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              aria-label={name}
              className={({ isActive }) =>
                `flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:bg-slate-100 hover:text-indigo-600"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={19} strokeWidth={isActive ? 2.5 : 2} />

                  <span className="w-full truncate text-center text-[9px] font-semibold sm:text-[10px]">
                    {name}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
