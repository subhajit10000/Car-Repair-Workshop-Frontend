import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { LayoutDashboard, UserCircle, LogOut, CalendarDays, Wrench, MessageCircle, CreditCard, Building2, TrendingUp, Menu, X } from "lucide-react";
import { getCurrentUser, clearAuth } from "../../utils/storage.js";
import axiosInstance from "../../api/axiosInstance.js";
import { ROLE_LABELS } from "../../constants/roles.js";

const links = {
  ADMIN: [
    ["Dashboard", "/admin-dashboard", LayoutDashboard],
    ["Workshops & Managers", "/admin/workshops", Building2],
    ["Bookings", "/admin/bookings", CalendarDays],
    ["Sales Analytics", "/analytics/sales", TrendingUp],
  ],
  CUSTOMER: [
    ["Dashboard", "/customer-dashboard", LayoutDashboard],
    ["My Bookings", "/my-bookings", CalendarDays],
    ["My Vehicles", "/my-vehicles", Wrench],
    ["Chat", "/community", MessageCircle],
    ["Payments & Feedback", "/payments-feedback", CreditCard],
  ],
  WORKSHOP_MANAGER: [
    ["Dashboard", "/manager-dashboard", LayoutDashboard],
    ["Bookings", "/admin/bookings", CalendarDays],
    ["Workshop Operations", "/workshop-dashboard", Wrench],
    ["Sales Analytics", "/analytics/sales", TrendingUp],
  ],
  SERVICE_ADVISOR: [
    ["Dashboard", "/service-advisor-dashboard", LayoutDashboard],
    ["Customer Chat", "/service-advisor-dashboard", MessageCircle],
  ],
  MECHANIC: [
    ["Dashboard", "/mechanic-dashboard", LayoutDashboard],
    ["Customer Chat", "/mechanic-dashboard", MessageCircle],
  ],
};

export default function DashboardLayout({ children }) {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [loggingOut, setLoggingOut] = useState(false);
  const role = user?.role?.toUpperCase() || "CUSTOMER";
  const navItems = links[role] || links.CUSTOMER;

  const logout = async () => {
    try { setLoggingOut(true); await axiosInstance.post("/auth/logout"); } catch {} finally { clearAuth(); navigate("/login", { replace: true }); }
  };

  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  // Lock page scroll behind the drawer + close on Escape
  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  const navLinkClass = ({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-yellow-500 text-zinc-950" : "text-zinc-400 hover:bg-zinc-800 hover:text-white"}`;

  const sidebarBody = (
    <>
      <div className="px-6 py-6 border-b border-zinc-800 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to="/" className="text-xl font-black hover:opacity-90 transition">Car<span className="text-yellow-500">Detailing</span></Link>
          <p className="text-xs text-zinc-500 mt-1">{ROLE_LABELS[role] || role}</p>
        </div>
        <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="lg:hidden -mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-xl text-zinc-400 hover:bg-zinc-800 hover:text-white">
          <X size={20} />
        </button>
      </div>
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map(([label, to, Icon]) => (
          <NavLink key={label} to={to} className={navLinkClass}>
            <Icon size={18}/>{label}
          </NavLink>
        ))}
        <NavLink to="/profile" className={navLinkClass}>
          <UserCircle size={18}/> Profile
        </NavLink>
      </nav>
      <div className="p-4 border-t border-zinc-800">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/70 mb-3">
          {user?.profilePicture?.url ? <img src={user.profilePicture.url} className="w-10 h-10 rounded-full object-cover"/> : <div className="w-10 h-10 shrink-0 rounded-full bg-yellow-500 text-zinc-950 grid place-items-center font-bold">{user?.firstName?.[0]}</div>}
          <div className="min-w-0"><p className="font-semibold truncate">{user?.firstName} {user?.lastName}</p><p className="text-xs text-zinc-500 truncate">{user?.email}</p></div>
        </div>
        <button onClick={logout} disabled={loggingOut} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition">
          <LogOut size={18}/>{loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-dvh bg-zinc-950 text-white flex">
      {/* Desktop sidebar (>= 1024px) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-zinc-800 bg-zinc-900/95 lg:flex lg:flex-col">
        {sidebarBody}
      </aside>

      {/* Mobile / tablet top bar (< 1024px) */}
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-900/95 px-4 backdrop-blur-xl lg:hidden">
        <Link to="/" className="text-lg font-black">Car<span className="text-yellow-500">Detailing</span></Link>
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} className="-mr-2 grid h-10 w-10 place-items-center rounded-xl text-zinc-300 hover:bg-zinc-800 hover:text-white">
          <Menu size={22} />
        </button>
      </header>

      {/* Mobile / tablet drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div onClick={() => setMenuOpen(false)} className={`absolute inset-0 bg-black/70 transition-opacity duration-200 ${menuOpen ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute inset-y-0 left-0 flex w-[85%] max-w-xs flex-col border-r border-zinc-800 bg-zinc-900 transition-transform duration-200 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
          {sidebarBody}
        </aside>
      </div>

      <main className="w-full min-w-0 lg:ml-72 min-h-dvh p-4 sm:p-6 lg:p-10 pt-[4.5rem] sm:pt-20 lg:pt-10">{children}</main>
    </div>
  );
}
