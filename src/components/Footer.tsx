import { Link } from "react-router-dom"
import { Mail, Phone, MapPin } from "lucide-react"
import {
  BsTwitterX,
  BsFacebook,
  BsInstagram,
  BsLinkedin,
} from "react-icons/bs"
import Container from "@/components/Container"

const quickLinks = [
  { label: "Dashboard", to: { pathname: "/", hash: "#dashboard" } },
  { label: "Analytics", to: { pathname: "/", hash: "#analytics" } },
  { label: "Alerts", to: { pathname: "/", hash: "#alerts" } },
  { label: "Devices", to: { pathname: "/", hash: "#devices" } },
  { label: "Add Patient", to: { pathname: "/patients/new" } },
]

const socials = [
  { icon: BsTwitterX, label: "X" },
  { icon: BsFacebook, label: "Facebook" },
  { icon: BsInstagram, label: "Instagram" },
  { icon: BsLinkedin, label: "LinkedIn" },
]

export default function Footer() {
  return (
    <footer className="bg-medi-dark text-white/75">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link
            to={{ pathname: "/", hash: "#dashboard" }}
            className="inline-block rounded-xl bg-white px-3 py-1.5"
          >
            <img
              src="/logo.png"
              alt="Smart Healthcare Monitoring"
              className="h-[64px] w-auto"
            />
          </Link>
          <p className="mt-4 text-sm leading-relaxed">
            Real-time patient vitals, smart health alerts and wearable device
            monitoring, all in one place for doctors.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <p className="mb-4 font-heading text-base font-semibold text-white">
            Quick Links
          </p>
          <ul className="space-y-2.5 text-sm">
            {quickLinks.map(({ label, to }) => (
              <li key={label}>
                <Link
                  to={to}
                  className="transition-colors duration-300 hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="mb-4 font-heading text-base font-semibold text-white">
            Contact
          </p>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-sky-300" />
              <span>123 Healthcare Avenue, Dhaka, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="shrink-0 text-sky-300" />
              <span>+880 1234 567890</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="shrink-0 text-sky-300" />
              <a
                href="mailto:contact@smarthealth.com"
                className="transition-colors duration-300 hover:text-white"
              >
                contact@smarthealth.com
              </a>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <p className="mb-4 font-heading text-base font-semibold text-white">
            Follow Us
          </p>
          <p className="mb-4 text-sm">
            Stay updated with news and features from SmartHealth.
          </p>
          <div className="flex gap-3">
            {socials.map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/80 transition-colors duration-300 hover:border-medi hover:bg-medi hover:text-white"
              >
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </Container>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-center text-sm sm:flex-row sm:text-left">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <span className="font-semibold text-white">SmartHealth</span>. All
            rights reserved.
          </p>
          <p className="text-white/55">Smart Healthcare Monitoring Platform</p>
        </Container>
      </div>
    </footer>
  )
}