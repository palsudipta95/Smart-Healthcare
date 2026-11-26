import { useEffect, useState } from "react"
import { NavLink, Link, Outlet } from "react-router-dom"
import { Mail, Phone, Menu, X } from "lucide-react"
import { BsTwitterX, BsFacebook, BsInstagram, BsLinkedin } from "react-icons/bs"
import Container from "@/components/Container"
import { useAlerts } from "@/features/alerts/hooks"

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/analytics", label: "Analytics" },
  { to: "/alerts", label: "Alerts" },
  { to: "/devices", label: "Devices" },
]

const socials = [BsTwitterX, BsFacebook, BsInstagram, BsLinkedin]

export default function Layout() {
  const { unreadCount } = useAlerts()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-white font-body text-[#444]">
      <header
        className={`sticky top-0 z-[997] bg-white transition-all duration-500 ${scrolled ? "shadow-[0_0_18px_rgba(0,0,0,0.1)]" : ""
          }`}
      >
        {/* Top bar */}
        <div
          className={`bg-medi text-sm text-white transition-all duration-500 ${scrolled ? "invisible h-0 overflow-hidden" : "h-10"
            }`}
        >
          <Container className="flex h-10 items-center justify-center md:justify-between">
            <div className="flex items-center">
              <span className="flex items-center gap-[5px]">
                <Mail size={14} />
                <a
                  href="mailto:contact@smarthealth.com"
                  className="text-white hover:underline"
                >
                  contact@smarthealth.com
                </a>
              </span>
              <span className="ml-6 flex items-center gap-[5px]">
                <Phone size={14} /> +880 1234 567890
              </span>
            </div>
            <div className="hidden items-center md:flex">
              {socials.map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="ml-5 text-white/60 transition hover:text-white"
                >
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </Container>
        </div>

        {/* Branding */}
        <div className="min-h-[60px] py-[10px]">
          <Container className="relative flex items-center">
            <Link to="/" className="mr-auto leading-none">
              <h1 className="m-0 font-heading text-[30px] font-bold text-medi-dark">
                SmartHealth
              </h1>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden min-[1200px]:block">
              <ul className="m-0 flex list-none items-center p-0">
                {links.map(({ to, label }) => (
                  <li
                    key={to}
                    className="whitespace-nowrap px-[14px] py-[15px] last:pr-0"
                  >

                    <NavLink
                      to={to}
                      end={to === "/"}
                      className={({ isActive }) =>
                        `relative flex items-center px-[2px] font-nav text-[15px] font-normal transition-all duration-300 before:absolute before:-bottom-[6px] before:left-0 before:h-[2px] before:bg-medi before:transition-all before:duration-300 hover:text-medi hover:before:w-full ${isActive
                          ? "text-medi before:w-full"
                          : "text-medi-dark before:w-0"
                        }`
                      }
                    >
                      {label}
                      {label === "Alerts" && unreadCount > 0 && (
                        <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] leading-none text-white">
                          {unreadCount}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <Link
              to="/patients/new"
              className="ml-[30px] hidden rounded-full bg-medi px-[25px] py-2 text-sm text-white transition duration-300 hover:bg-medi/85 hover:text-white max-[1199px]:mr-[15px] max-[1199px]:ml-0 max-[1199px]:px-[15px] max-[1199px]:py-1.5 sm:block"
            >
              Add Patient
            </Link>

            <button
              className="leading-none text-medi-dark min-[1200px]:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X size={28} /> : <Menu size={28} />}
            </button>
          </Container>
        </div>

        {/* Mobile nav */}
        {open && (
          <nav className="border-t border-slate-100 bg-white px-3 py-2 min-[1200px]:hidden">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block px-5 py-[10px] font-nav text-[15px] ${isActive ? "text-medi" : "text-medi-dark"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  )
}