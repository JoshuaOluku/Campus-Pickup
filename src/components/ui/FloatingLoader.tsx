export default function FloatingLoader({label='Loading'}:{label?:string}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f5fc] px-5">
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-violet-100 bg-white px-8 py-10 shadow-sm">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-2xl font-black text-[#4c12a8]">P</span>
        <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-violet-100 border-t-[#4c12a8]" aria-hidden="true"/>
        <p className="text-sm font-semibold text-slate-600">{label}</p>
      </div>
    </main>
  )
}
