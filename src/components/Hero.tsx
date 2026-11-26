import { Link } from "react-router-dom"
import { ChevronRight, Users, TriangleAlert, Watch } from "lucide-react"
import Container from "@/components/Container"

const boxes = [
  { icon: Users, title: "Patients Monitored", text: "128 patients are under active remote monitoring right now" },
  { icon: TriangleAlert, title: "Critical Alerts", text: "3 patients need immediate attention based on live vitals" },
  { icon: Watch, title: "Devices Online", text: "112 wearable devices are connected and syncing data" },
]

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100vh-112px)] items-center justify-center overflow-hidden bg-medi-light py-20">
      <img
        src="/hero-bg.jpg"
        alt=""
        className="absolute inset-0 z-[1] block h-full w-full object-cover"
      />

      <Container className="relative z-[3]">
        <div>
          <h2 className="m-0 text-[48px] font-bold">WELCOME, DR. RAHMAN</h2>
          <p className="m-0 text-2xl">Smart Healthcare Monitoring Platform</p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Blue box */}
          <div className="rounded bg-medi p-[30px] text-white">
            <h3 className="mb-[30px] text-[34px] font-bold !text-white">
              Today's Overview
            </h3>
            <p className="mb-[30px]">
              Track patient vitals in real time, review alerts and keep every
              patient's wearable data in one place.
            </p>
            <div className="text-center">
              <Link
                to="/alerts"
                className="inline-flex items-center gap-1 rounded-full bg-white/20 px-[30px] pb-2 pt-1.5 text-white transition-all duration-[400ms] hover:bg-white hover:text-medi"
              >
                <span>View Alerts</span> <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          {/* Icon boxes */}
          <div className="grid gap-6 sm:grid-cols-3 lg:col-span-2">
            {boxes.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="w-full rounded-[10px] bg-white/80 px-[30px] py-10 text-center shadow-[0_2px_15px_rgba(0,0,0,0.1)]"
              >
                <Icon size={40} className="mx-auto text-medi" />
                <h4 className="mb-5 mt-[10px] text-[20px] font-bold">{title}</h4>
                <p className="text-[15px] text-[#444]/70">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}