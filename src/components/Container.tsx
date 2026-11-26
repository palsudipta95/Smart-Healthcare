export default function Container({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`mx-auto w-full px-3 min-[1200px]:max-w-[1140px] min-[1400px]:max-w-[1320px] ${className}`}
    >
      {children}
    </div>
  )
}