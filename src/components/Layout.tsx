import { useState } from "react"
import { NavLink, Link, Outlet, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { useAlerts } from "@/features/alerts/hooks"
import { useAuth } from "@/features/auth/AuthContext"

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/analytics", label: "Analytics" },
  { to: "/alerts", label: "Alerts" },
  { to: "/devices", label: "Devices" },
]

const glass =
  "border border-white/40 bg-white/80 text-medi-dark shadow-[0_4px_24px_rgba(0,0,0,0.15)] backdrop-blur-lg"

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { unreadCount } = useAlerts()
  const { logout } = useAuth()
  const { pathname } = useLocation()
  const isHome = pathname === "/"

  const badge =
    unreadCount > 0 ? (
      <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] leading-none text-white">
        {unreadCount}
      </span>
    ) : null

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex items-center rounded-full px-5 py-1.5 font-nav text-[15px] transition-colors duration-300 ${
      isActive
        ? "bg-medi/10 font-medium text-medi"
        : "text-medi-dark hover:text-medi"
    }`

  return (
    <div className="relative isolate min-h-screen bg-medi-dark font-body text-[#444]">
      {/* Fixed background: shob page e same, scroll korleo jaygay thake */}
      <div className="fixed inset-0 -z-10">
        <img
          src="/dashboard-bg.jpg"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-medi-dark/30 via-medi-dark/10 to-medi-dark/35" />
      </div>

      {/* Wrapper er height 0, tai navbar page er upor bhashe */}
      <header className="sticky top-0 z-[997] h-0">
        <div className="px-4 pt-4 sm:px-6">
          <div className="flex items-center justify-between min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr]">
            {/* Left: logo */}
            <div className="flex justify-start">
              <Link to="/" className={`rounded-full px-5 py-2 leading-none ${glass}`}>
                <span className="font-heading text-xl font-bold text-medi-dark">
                  SmartHealth
                </span>
              </Link>
            </div>

            {/* Center: pill */}
            <nav
              className={`hidden items-center gap-5 rounded-full px-8 py-2.5 min-[1100px]:flex ${glass}`}
            >
              {links.map(({ to, label }) => (
                <NavLink key={to} to={to} end={to === "/"} className={linkCls}>
                  {label}
                  {label === "Alerts" && badge}
                </NavLink>
              ))}
              <Link
                to="/patients/new"
                className="ml-4 rounded-full bg-medi px-6 py-2 text-sm text-white transition duration-300 hover:bg-medi/85 hover:text-white"
              >
                Add Patient
              </Link>
            </nav>

            {/* Right: logout (desktop), hamburger (mobile) */}
            <div className="flex justify-end">
              <button
                onClick={logout}
                className={`hidden rounded-full px-5 py-2 text-sm transition hover:text-medi min-[1100px]:block ${glass}`}
              >
                Logout
              </button>
              <button
                className={`rounded-full p-2 leading-none min-[1100px]:hidden ${glass}`}
                onClick={() => setOpen(!open)}
                aria-label="Toggle menu"
              >
                {open ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {open && (
            <div className={`mt-2 rounded-3xl p-3 min-[1100px]:hidden ${glass}`}>
              <nav className="flex flex-col gap-1">
                {links.map(({ to, label }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    onClick={() => setOpen(false)}
                    className={linkCls}
                  >
                    {label}
                    {label === "Alerts" && badge}
                  </NavLink>
                ))}
              </nav>
              <div className="mt-3 flex items-center gap-3 border-t border-slate-200 pt-3">
                <Link
                  to="/patients/new"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-medi px-5 py-2 text-sm text-white hover:text-white"
                >
                  Add Patient
                </Link>
                <button
                  onClick={logout}
                  className="text-sm text-medi-dark hover:text-medi"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Home e Hero nijer padding ney. Onno page navbar er niche theke shuru */}
      <main className={isHome ? "" : "pt-[72px]"}>
        <Outlet />
      </main>
    </div>
  )
}