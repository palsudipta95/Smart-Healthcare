export default function SectionTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className="relative pb-[60px] text-center">
      <h2 className="relative mb-5 pb-5 text-[32px] font-medium text-medi-dark">
        {title}
        <span className="absolute bottom-px left-0 right-0 mx-auto block h-px w-40 bg-[#444]/40" />
        <span className="absolute bottom-0 left-0 right-0 mx-auto block h-[3px] w-[60px] bg-medi" />
      </h2>
      {subtitle && <p className="mb-0 text-slate-600">{subtitle}</p>}
    </div>
  )
}