import { useEffect, useState } from "react"
import { Link, Outlet, useLocation } from "react-router-dom"
import { Menu, X } from "lucide-react"
import { useAlerts } from "@/features/alerts/hooks"
import { useAuth } from "@/features/auth/AuthContext"
import Footer from "@/components/Footer"

const sections = [
  { id: "dashboard", label: "Dashboard" },
  { id: "analytics", label: "Analytics" },
  { id: "alerts", label: "Alerts" },
  { id: "devices", label: "Devices" },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [active, setActive] = useState("dashboard")
  const { unreadCount } = useAlerts()
  const { logout } = useAuth()
  const { pathname, hash, key } = useLocation()
  const isHome = pathname === "/"

  // Navbar link click korle (ba /#alerts address e ashle) oi section e scroll
  useEffect(() => {
    if (isHome && hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [pathname, hash, key, isHome])

  // Scroll korle active link ar hero-r niche gelo kina track kore
  useEffect(() => {
    if (!isHome) return
    const onScroll = () => {
      setPastHero(window.scrollY > window.innerHeight - 100)
      let current = sections[0].id
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= 180) current = s.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [isHome])

  // true hole: hero image er upor, white text
  const onDark = isHome && !pastHero && !open

  const badge =
    unreadCount > 0 ? (
      <span className="ml-2 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] leading-none tracking-normal text-white">
        {unreadCount}
      </span>
    ) : null

  const linkCls = (isActive: boolean) =>
    `relative flex items-center py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 after:absolute after:-bottom-0.5 after:left-0 after:h-[2px] after:bg-current after:transition-all after:duration-300 ${
      isActive ? "after:w-full" : "after:w-0 hover:after:w-full"
    } ${
      onDark
        ? isActive
          ? "text-white"
          : "text-white/75 hover:text-white"
        : isActive
          ? "text-medi"
          : "text-medi-dark/80 hover:text-medi"
    }`

  const btnBase =
    "rounded-full px-5 py-2 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300"

  const ghostCls = `${btnBase} border ${
    onDark
      ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
      : "border-medi-dark/30 text-medi-dark hover:bg-white/60"
  }`

  const primaryCls = `${btnBase} bg-medi text-white hover:bg-medi/85`

  // Bar er background:
  // 1. hero er upor: dark gradient
  // 2. hero er niche: halka blue (frosted)
  // 3. mobile menu khola: halka blue solid
  const barBg = open
    ? "bg-[#e3eefb] shadow-[0_2px_20px_rgba(25,119,204,0.12)]"
    : onDark
      ? "bg-linear-to-b from-medi-dark/80 via-medi-dark/40 to-transparent pb-8"
      : "bg-[#d6e6f7]/85 shadow-[0_2px_20px_rgba(25,119,204,0.12)] backdrop-blur-lg"

  return (
    <div className="min-h-screen bg-[#dde9f5] font-body text-[#444]">
      {/* Wrapper er height 0, tai bar page er upor bhashe, jayga ney na */}
      <header className="sticky top-0 z-[997] h-0">
        <div className={`transition-colors duration-300 ${barBg}`}>
          <div className="mx-auto flex h-[92px] max-w-[1400px] items-center justify-between pl-2 pr-4 sm:pl-3 sm:pr-8 min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr]">
            {/* Left: logo (boro, baam e, ektu niche) */}
            <div className="flex justify-start">
              <Link
                to={{ pathname: "/", hash: "#dashboard" }}
                aria-label="SmartHealth home"
                className={`relative top-1.5 flex items-center rounded-xl px-2.5 py-1 transition-colors duration-300 ${
                  onDark ? "bg-white/95 shadow-md" : ""
                }`}
              >
                <img
                  src="/logo.png"
                  alt="Smart Healthcare Monitoring"
                  className="h-[76px] w-auto"
                />
              </Link>
            </div>

            {/* Center: links */}
            <nav className="hidden items-center gap-10 min-[1100px]:flex">
              {sections.map(({ id, label }) => (
                <Link
                  key={id}
                  to={{ pathname: "/", hash: `#${id}` }}
                  className={linkCls(isHome && active === id)}
                >
                  {label}
                  {id === "alerts" && badge}
                </Link>
              ))}
            </nav>

            {/* Right: buttons (desktop), hamburger (mobile) */}
            <div className="flex items-center justify-end gap-3">
              <div className="hidden items-center gap-3 min-[1100px]:flex">
                <button onClick={logout} className={ghostCls}>
                  Logout
                </button>
                <Link to="/patients/new" className={primaryCls}>
                  Add Patient
                </Link>
              </div>
              <button
                className={`leading-none min-[1100px]:hidden ${
                  onDark ? "text-white" : "text-medi-dark"
                }`}
                onClick={() => setOpen(!open)}
                aria-label="Toggle menu"
              >
                {open ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {open && (
            <div className="border-t border-medi/10 bg-[#e3eefb] px-4 pb-4 pt-2 min-[1100px]:hidden">
              <nav className="flex flex-col">
                {sections.map(({ id, label }) => (
                  <Link
                    key={id}
                    to={{ pathname: "/", hash: `#${id}` }}
                    onClick={() => setOpen(false)}
                    className={`flex items-center py-3 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] ${
                      isHome && active === id ? "text-medi" : "text-medi-dark/70"
                    }`}
                  >
                    {label}
                    {id === "alerts" && badge}
                  </Link>
                ))}
              </nav>
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={logout}
                  className={`${btnBase} border border-medi-dark/30 text-medi-dark`}
                >
                  Logout
                </button>
                <Link
                  to="/patients/new"
                  onClick={() => setOpen(false)}
                  className={primaryCls}
                >
                  Add Patient
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Home e Hero nijer padding ney. Onno page bar er niche theke shuru */}
            <main className={isHome ? "" : "pt-[92px]"}>
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}