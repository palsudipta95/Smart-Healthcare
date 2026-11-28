import Dashboard from "@/pages/Dashboard"
import Analytics from "@/pages/Analytics"
import Alerts from "@/pages/Alerts"
import Devices from "@/pages/Devices"

// Shob section ekta page e. Navbar er link gulo ei id gulo te scroll kore
export default function Home() {
  return (
    <>
      <div id="dashboard">
        <Dashboard />
      </div>
     <div id="analytics" className="scroll-mt-[92px] bg-[#cfe0f2]">
        <Analytics />
      </div>
      <div id="alerts" className="scroll-mt-[92px] bg-[#dde9f5]">
        <Alerts />
      </div>
      <div id="devices" className="scroll-mt-[92px] bg-[#cfe0f2]">
        <Devices />
      </div>
    </>
  )
}