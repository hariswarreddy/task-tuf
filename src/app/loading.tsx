export default function Loading() {
  return (
    <main className="min-h-screen px-2 pb-16 pt-8 sm:px-4">
      <div className="mx-auto max-w-[1040px] animate-pulse">
        <div className="mx-auto -mb-[0.3rem] flex w-fit justify-center gap-2 rounded-full bg-slate-700 px-3 py-1">
          {Array.from({ length: 18 }, (_, idx) => (
            <span
              key={idx}
              className="h-[0.8rem] w-[0.5rem] rounded-full border border-slate-300/70"
              aria-hidden="true"
            />
          ))}
        </div>

        <section className="overflow-hidden rounded-sm border border-black/10 bg-slate-100 ">
          <div className="h-[280px] bg-slate-300/80 sm:h-[320px]" />

          <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-[0.95fr_1.35fr] md:gap-5 md:p-5">
            <div className="rounded-xl border border-slate-300 bg-white/70 p-4">
              <div className="mb-4 h-5 w-24 rounded bg-slate-300" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-slate-200" />
                <div className="h-4 w-[92%] rounded bg-slate-200" />
                <div className="h-4 w-[88%] rounded bg-slate-200" />
              </div>
              <div className="mt-6 space-y-2">
                <div className="h-4 w-full rounded bg-slate-200" />
                <div className="h-4 w-[90%] rounded bg-slate-200" />
                <div className="h-4 w-[84%] rounded bg-slate-200" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-300 bg-white/70 p-4">
              <div className="mb-4 h-10 w-full rounded bg-slate-300" />
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 35 }, (_, idx) => (
                  <div key={idx} className="h-10 rounded bg-slate-200" />
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
