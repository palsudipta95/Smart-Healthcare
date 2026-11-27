// Shob page er shared solid white card style
export const panel =
  "rounded-2xl border-2 border-transparent bg-white text-[#444] shadow-[0_2px_15px_rgba(0,0,0,0.15)]"

// Hover korle blue border hoy
export const card = `${panel} transition-colors duration-300 hover:border-medi`

export const tile =
  "rounded-xl border-2 border-transparent bg-medi-light transition-colors duration-300 hover:border-medi"

// rounded-md ba rounded-full alada dite hobe
export const field =
  "w-full border border-slate-200 bg-white px-3 py-2 text-[#444] outline-none placeholder:text-slate-400 focus:border-medi"

export const pill = (active: boolean) =>
  `rounded-full px-4 py-1.5 text-sm transition ${
    active ? "bg-medi text-white" : "bg-medi-light text-medi-dark hover:bg-slate-200"
  }`

// Recharts er jonno
export const axisTick = { fontSize: 11, fill: "#64748b" }
export const gridStroke = "#cfd6e0"