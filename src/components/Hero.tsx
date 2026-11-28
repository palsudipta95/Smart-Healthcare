import { Link } from "react-router-dom"
import {
  Activity,
  Users,
  TriangleAlert,
  Watch,
  ChevronRight,
  type LucideIcon,
} from "lucide-react"
import Container from "@/components/Container"
import { usePatients } from "@/features/patients/hooks"
import { useDevices } from "@/features/devices/hooks"
import { useAlerts } from "@/features/alerts/hooks"

interface StatCardProps {
  icon: LucideIcon
  title: string
  text: string
  to: string
  cta: string
}

function StatCard({ icon: Icon, title, text, to, cta }: StatCardProps) {
  const cls =
    "group flex h-full min-h-[220px] flex-col items-center rounded-2xl border-2 border-transparent bg-white px-4 py-6 text-center shadow-[0_2px_15px_rgba(0,0,0,0.15)] transition duration-300 hover:-translate-y-1 hover:border-medi hover:bg-medi hover:shadow-[0_8px_25px_rgba(25,119,204,0.45)]"

  const body = (
    <>
      <Icon
        size={28}
        className="text-medi transition-colors duration-300 group-hover:text-white"
      />
      <h4 className="mb-2 mt-2 text-base font-bold transition-colors duration-300 group-hover:text-white">
        {title}
      </h4>
      <p className="mb-4 text-sm text-[#444]/70 transition-colors duration-300 group-hover:text-white/90">
        {text}
      </p>
      <span className="mt-auto inline-flex items-center gap-1 rounded-full bg-medi/10 px-5 pb-1.5 pt-1 text-sm text-medi transition-all duration-300 group-hover:bg-white/20 group-hover:text-white">
        {cta} <ChevronRight size={14} />
      </span>
    </>
  )

  // "#patients" hole same page e scroll, noile onno page e jay
  return to.startsWith("#") ? (
    <a href={to} className={cls}>
      {body}
    </a>
  ) : (
    <Link to={to} className={cls}>
      {body}
    </Link>
  )
}

export default function Hero() {
  const { data: patients } = usePatients()
  const { data: devices } = useDevices()
  const { alerts, unreadCount } = useAlerts()

  const total = patients?.length ?? 0
  const critical = alerts.filter(
    (a) => a.severity === "critical" && !a.acknowledged
  ).length
  const online = devices?.filter((d) => d.status === "connected").length ?? 0
  const deviceTotal = devices?.length ?? 0

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden pb-16 pt-32">
      {/* Background image: niche giye page er halka background e mishe jay */}
      <img
        src="/image.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-medi-dark/40 via-medi-dark/20 to-[#dde9f5]" />
      <Container className="relative z-[3]">
        <div className="text-center">
          <h2 className="m-0 text-[48px] font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
            WELCOME, DR. RAHMAN
          </h2>
          <p className="m-0 text-2xl text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
            Smart Healthcare Monitoring Platform
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Activity}
            title="Today's Overview"
            text={`${unreadCount} unacknowledged ${
              unreadCount === 1 ? "alert" : "alerts"
            } across ${total} monitored ${total === 1 ? "patient" : "patients"}`}
           to="#alerts"
            cta="View Alerts"
          />
          <StatCard
            icon={Users}
            title="Patients Monitored"
            text={`${total} ${
              total === 1 ? "patient" : "patients"
            } under active remote monitoring`}
            to="#patients"
            cta="View Patients"
          />
          <StatCard
            icon={TriangleAlert}
            title="Critical Alerts"
            text={
              critical === 0
                ? "No critical alerts right now"
                : `${critical} critical ${
                    critical === 1 ? "alert needs" : "alerts need"
                  } immediate attention`
            }
            to="/alerts"
            cta="View Critical"
          />
          <StatCard
            icon={Watch}
            title="Devices Online"
            text={`${online} of ${deviceTotal} wearable devices are connected`}
           to="#devices"
            cta="View Devices"
          />
        </div>
      </Container>
    </section>
  )
}