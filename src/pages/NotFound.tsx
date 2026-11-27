import { Link } from "react-router-dom"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-medi-light px-4 text-center font-body text-[#444]">
      <p className="font-heading text-[80px] font-bold leading-none text-medi">404</p>
      <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you are looking for doesn't exist.</p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-medi px-[25px] py-2 text-sm text-white transition hover:bg-medi/85"
      >
        Back to dashboard
      </Link>
    </div>
  )
}