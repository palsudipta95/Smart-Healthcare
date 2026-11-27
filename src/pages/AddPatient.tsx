import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import Container from "@/components/Container"
import SectionTitle from "@/components/SectionTitle"
import { useAddPatient } from "@/features/patients/hooks"
import { panel, field } from "@/lib/theme"
import type { Patient } from "@/types"

export default function AddPatient() {
  const navigate = useNavigate()
  const add = useAddPatient()

  const [name, setName] = useState("")
  const [age, setAge] = useState("")
  const [gender, setGender] = useState<Patient["gender"]>("male")
  const [condition, setCondition] = useState("")
  const [error, setError] = useState("")

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const ageNum = parseInt(age, 10)

    if (!name.trim() || !condition.trim()) {
      setError("Name and condition are required")
      return
    }
    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setError("Age must be between 0 and 120")
      return
    }

    setError("")
    add.mutate(
      { name: name.trim(), age: ageNum, gender, condition: condition.trim() },
      { onSuccess: (p) => navigate(`/patients/${p.id}`) }
    )
  }

  return (
    <section className="py-[60px]">
      <Container>
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1 text-sm text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)] hover:underline"
        >
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <SectionTitle
          title="Add Patient"
          subtitle="Enter the new patient's basic information"
        />

        <form onSubmit={submit} className={`${panel} mx-auto max-w-xl space-y-5 p-8`}>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-500">Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Abdul Karim"
              className={`${field} rounded-md`}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-500">Age</span>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 45"
                className={`${field} rounded-md`}
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-500">Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Patient["gender"])}
                className={`${field} rounded-md`}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block text-slate-500">Condition</span>
            <input
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="e.g. Hypertension"
              className={`${field} rounded-md`}
            />
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <p className="text-xs text-slate-400">
            Until a device is paired, this patient shows default (normal) vitals.
          </p>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={add.isPending}
              className="rounded-full bg-medi px-[25px] py-2 text-sm text-white transition hover:bg-medi/85 disabled:opacity-50"
            >
              {add.isPending ? "Saving..." : "Save Patient"}
            </button>
            <Link
              to="/"
              className="rounded-full bg-medi-light px-[25px] py-2 text-sm text-medi-dark transition hover:bg-slate-200"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Container>
    </section>
  )
}