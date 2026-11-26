import { useState } from "react"
import { Link } from "react-router-dom"
import { Search } from "lucide-react"
import Hero from "@/components/Hero"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import StatusBadge from "@/components/StatusBadge"
import { usePatients } from "@/features/patients/hooks"
import type { Severity } from "@/types"

const filters: ("all" | Severity)[] = ["all", "normal", "warning", "critical"]

export default function Dashboard() {
  const { data, isLoading } = usePatients()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | Severity>("all")

  const rows = (data ?? []).filter(
    (p) =>
      (filter === "all" || p.status === filter) &&
      (p.name + p.condition).toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <Hero />
      <section className="bg-white py-[60px]">
        <Container>
          <SectionTitle title="Patients" subtitle="Live overview of all monitored patients" />

          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative md:w-80">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name or condition..."
                className="w-full rounded-full border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-medi"
              />
            </div>
            <div className="flex gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-4 py-1.5 text-sm capitalize transition ${
                    filter === f
                      ? "bg-medi text-white"
                      : "bg-medi-light text-medi-dark hover:bg-slate-200"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg bg-white shadow-[0_2px_15px_rgba(0,0,0,0.1)]">
            <table className="w-full text-left text-sm">
              <thead className="bg-medi-light text-medi-dark">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Condition</th>
                  <th className="px-5 py-3">Heart Rate</th>
                  <th className="px-5 py-3">SpO₂</th>
                  <th className="px-5 py-3">BP</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-400">Loading...</td></tr>
                )}
                {!isLoading && rows.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-slate-400">No patients found</td></tr>
                )}
                {rows.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100 hover:bg-medi-light/60">
                    <td className="px-5 py-3">
                      <Link to={`/patients/${p.id}`} className="font-medium text-medi-dark hover:text-medi">
                        {p.name}
                      </Link>
                      <div className="text-xs capitalize text-slate-400">{p.age} yrs, {p.gender}</div>
                    </td>
                    <td className="px-5 py-3">{p.condition}</td>
                    <td className="px-5 py-3">{p.vital.heartRate} bpm</td>
                    <td className="px-5 py-3">{p.vital.spo2}%</td>
                    <td className="px-5 py-3">{p.vital.systolic}/{p.vital.diastolic}</td>
                    <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>
    </>
  )
}