import { useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "@/features/auth/AuthContext"

const inputCls =
    "w-full rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-medi"

export default function Login() {
    const { user, login } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    if (user) return <Navigate to="/" replace />

    const submit = async (e: FormEvent) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            await login(email, password)
            navigate("/", { replace: true })
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="relative flex min-h-screen items-center justify-center bg-medi-light px-4 font-body text-[#444]">
            <img
                src="/hero-bg.jpg"
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
            />

            <form
                onSubmit={submit}
                className="relative w-full max-w-md rounded-lg bg-white p-8 shadow-[0_2px_15px_rgba(0,0,0,0.1)]"
            >
                <h1 className="mb-1 text-center font-heading text-[30px] font-bold text-medi-dark">
                    SmartHealth
                </h1>
                <p className="mb-6 text-center text-sm text-slate-500">
                    Sign in to the doctor portal
                </p>
                <div className="space-y-4">
                    <label className="block text-sm">
                        <span className="mb-1 block text-slate-500">Email</span>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="doctor@smarthealth.com"
                            className={inputCls}
                            autoFocus
                        />
                    </label>
                    <label className="block text-sm">
                        <span className="mb-1 block text-slate-500">Password</span>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={inputCls}
                        />
                    </label>
                </div>

                {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full rounded-full bg-medi py-2.5 text-sm text-white transition hover:bg-medi/85 disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Login"}
                </button>

                <p className="mt-4 rounded-md bg-medi-light p-3 text-center text-xs text-slate-500">
                    Demo: <b>doctor@smarthealth.com</b> / <b>doctor123</b>
                </p>
            </form>
        </div>
    )
}