import { useState } from "react"
import { Link } from "react-router-dom"
import { Search } from "lucide-react"
import Hero from "@/components/Hero"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import StatusBadge from "@/components/StatusBadge"
import { usePatients } from "@/features/patients/hooks"
import { panel, field, pill } from "@/lib/theme"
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

      <section id="patients" className="scroll-mt-24 pb-[60px]">
        <Container>
          <SectionTitle
            title="Patients"
            subtitle="Live overview of all monitored patients"
          />

          <div className={`${panel} p-6 sm:p-8`}>
            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative md:w-80">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or condition..."
                  className={`${field} rounded-full pl-9 pr-4 text-sm`}
                />
              </div>
              <div className="flex gap-2">
                {filters.map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`${pill(filter === f)} capitalize`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-100">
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
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                        Loading...
                      </td>
                    </tr>
                  )}
                  {!isLoading && rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                        No patients found
                      </td>
                    </tr>
                  )}
                  {rows.map((p) => (
                    <tr
                      key={p.id}
                      className="border-t border-slate-100 transition hover:bg-medi-light/60"
                    >
                      <td className="px-5 py-3">
                        <Link
                          to={`/patients/${p.id}`}
                          className="font-medium text-medi-dark hover:text-medi"
                        >
                          {p.name}
                        </Link>
                        <div className="text-xs capitalize text-slate-400">
                          {p.age} yrs, {p.gender}
                        </div>
                      </td>
                      <td className="px-5 py-3">{p.condition}</td>
                      <td className="px-5 py-3">{p.vital.heartRate} bpm</td>
                      <td className="px-5 py-3">{p.vital.spo2}%</td>
                      <td className="px-5 py-3">
                        {p.vital.systolic}/{p.vital.diastolic}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}