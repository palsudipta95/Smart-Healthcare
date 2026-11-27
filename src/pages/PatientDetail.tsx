import { Link, useParams } from "react-router-dom"
import { ArrowLeft, HeartPulse, Droplets, Gauge, Thermometer } from "lucide-react"
import Container from "@/components/Container"
import StatusBadge from "@/components/StatusBadge"
import { usePatient } from "@/features/patients/hooks"
import { panel, card } from "@/lib/theme"

export default function PatientDetail() {
  const { id = "" } = useParams()
  const { data: p, isLoading } = usePatient(id)

  if (isLoading)
    return <Container className="py-[60px] text-white">Loading...</Container>
  if (!p)
    return (
      <Container className="py-[60px] text-white">
        <p>Patient not found.</p>
        <Link to="/" className="underline">
          Back to dashboard
        </Link>
      </Container>
    )

  const vitals = [
    { icon: HeartPulse, label: "Heart Rate", value: `${p.vital.heartRate} bpm` },
    { icon: Droplets, label: "SpO₂", value: `${p.vital.spo2}%` },
    { icon: Gauge, label: "Blood Pressure", value: `${p.vital.systolic}/${p.vital.diastolic}` },
    { icon: Thermometer, label: "Temperature", value: `${p.vital.temperature}°C` },
  ]

  return (
    <section className="py-[60px]">
      <Container>
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)] hover:underline"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <div className={`${panel} mb-6 flex flex-wrap items-center justify-between gap-4 p-6`}>
          <div>
            <h2 className="text-2xl font-bold">{p.name}</h2>
            <p className="capitalize text-slate-500">
              {p.age} yrs, {p.gender} · {p.condition}
            </p>
          </div>
          <StatusBadge status={p.status} />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {vitals.map(({ icon: Icon, label, value }) => (
            <div key={label} className={`${card} p-6 text-center`}>
              <Icon size={32} className="mx-auto text-medi" />
              <p className="mt-3 text-sm text-slate-500">{label}</p>
              <p className="font-heading text-2xl font-semibold text-medi-dark">{value}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}