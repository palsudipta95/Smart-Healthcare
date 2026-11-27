export default function SectionTitle({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <div className="relative pb-[60px] text-center">
      <h2 className="relative mb-5 pb-5 text-[32px] font-medium text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
        {title}
        <span className="absolute bottom-px left-0 right-0 mx-auto block h-px w-40 bg-white/50" />
        <span className="absolute bottom-0 left-0 right-0 mx-auto block h-[3px] w-[60px] bg-medi" />
      </h2>
      {subtitle && (
        <p className="mb-0 text-white/90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]">
          {subtitle}
        </p>
      )}
    </div>
  )
}