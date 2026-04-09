"use client";

import { CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  buildCalendarDays,
  buildRangeLabel,
  compareDays,
  getInitialMonth,
  isWeekend,
  monthLabel,
  sameDay,
  startOfDay,
  toDateKey,
  toMonthKey,
  WEEK_DAYS
} from "@/lib/calendar";

type ThemeName = "Glacier" | "Sunset" | "Forest";

type Theme = {
  name: ThemeName;
  surface: string;
  accent: string;
  accentSoft: string;
  textStrong: string;
  textMuted: string;
  heroBackground: string;
};

const THEMES: Theme[] = [
  {
    name: "Glacier",
    surface: "#f7f8fa",
    accent: "#1f8fdd",
    accentSoft: "#d8ecfb",
    textStrong: "#132437",
    textMuted: "#5c6b79",
    heroBackground:
      "linear-gradient(25deg, #64748b 0%, #93a8c7 52%, #e2e8f0 100%), radial-gradient(circle at 73% 69%, #2f4156 0, #2f4156 18%, transparent 19%), linear-gradient(335deg, transparent 35%, #0f172a 35.5%, #0f172a 42%, transparent 43%), linear-gradient(335deg, transparent 47%, #1f2937 48%, #1f2937 55%, transparent 56%), linear-gradient(335deg, transparent 58%, #374151 60%, #374151 66%, transparent 67%)"
  },
  {
    name: "Sunset",
    surface: "#fff8f3",
    accent: "#f05e3d",
    accentSoft: "#ffdccc",
    textStrong: "#322018",
    textMuted: "#7a5a4e",
    heroBackground:
      "linear-gradient(20deg, #321214 0%, #8f2e22 45%, #f8a861 100%), radial-gradient(circle at 78% 22%, rgba(255, 243, 222, 0.98) 0, rgba(255, 243, 222, 0.98) 7%, transparent 8%), linear-gradient(338deg, transparent 34%, #4c2626 35%, #4c2626 44%, transparent 45%), linear-gradient(330deg, transparent 46%, #8b3f2f 47%, #8b3f2f 56%, transparent 57%)"
  },
  {
    name: "Forest",
    surface: "#f4f9f5",
    accent: "#2c9264",
    accentSoft: "#d6f0e2",
    textStrong: "#173126",
    textMuted: "#4f6f62",
    heroBackground:
      "linear-gradient(24deg, #0f2920 0%, #246849 50%, #90b7a1 100%), radial-gradient(circle at 82% 22%, rgba(215, 255, 234, 0.96) 0, rgba(215, 255, 234, 0.96) 7%, transparent 8%), linear-gradient(337deg, transparent 35%, #132f22 36%, #132f22 45%, transparent 46%), linear-gradient(337deg, transparent 47%, #1f4b36 48%, #1f4b36 56%, transparent 57%)"
  }
];

function clampDateOrder(a: Date, b: Date): { start: Date; end: Date } {
  return compareDays(a, b) <= 0
    ? { start: startOfDay(a), end: startOfDay(b) }
    : { start: startOfDay(b), end: startOfDay(a) };
}

function dateBetween(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) {
    return false;
  }

  const check = startOfDay(date).getTime();
  return check > start.getTime() && check < end.getTime();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const normalized =
    clean.length === 3
      ? clean
          .split("")
          .map((char) => char + char)
          .join("")
      : clean;

  const value = Number.parseInt(normalized, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function WallCalendar() {
  const [activeMonth, setActiveMonth] = useState<Date>(getInitialMonth());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [monthNotes, setMonthNotes] = useState<Record<string, string>>({});
  const [rangeNotes, setRangeNotes] = useState<Record<string, string>>({});
  const [themeIndex, setThemeIndex] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [introVisible, setIntroVisible] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const calendarRef = useRef<HTMLDivElement | null>(null);
  const liquidRef = useRef<HTMLDivElement | null>(null);

  const theme = THEMES[themeIndex];
  const days = useMemo(() => buildCalendarDays(activeMonth), [activeMonth]);
  const monthKey = toMonthKey(activeMonth);
  const rangeKey =
    startDate && endDate ? `${toDateKey(startDate)}_${toDateKey(endDate)}` : "";

  const monthNoteValue = monthNotes[monthKey] ?? "";
  const rangeNoteValue = rangeNotes[rangeKey] ?? "";

  useEffect(() => {
    try {
      const savedMonthNotes = window.localStorage.getItem("wallcal.monthNotes");
      const savedRangeNotes = window.localStorage.getItem("wallcal.rangeNotes");
      const savedTheme = window.localStorage.getItem("wallcal.theme");

      if (savedMonthNotes) {
        setMonthNotes(JSON.parse(savedMonthNotes));
      }

      if (savedRangeNotes) {
        setRangeNotes(JSON.parse(savedRangeNotes));
      }

      if (savedTheme) {
        const idx = THEMES.findIndex((t) => t.name === savedTheme);
        if (idx >= 0) {
          setThemeIndex(idx);
        }
      }
    } catch {
      // no-op fallback on malformed local storage
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("wallcal.monthNotes", JSON.stringify(monthNotes));
  }, [monthNotes]);

  useEffect(() => {
    window.localStorage.setItem("wallcal.rangeNotes", JSON.stringify(rangeNotes));
  }, [rangeNotes]);

  useEffect(() => {
    window.localStorage.setItem("wallcal.theme", theme.name);
  }, [theme.name]);

  useEffect(() => {
    if (!sectionRef.current || !calendarRef.current) {
      return;
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      setIntroVisible(false);
      gsap.set(calendarRef.current, { autoAlpha: 1, y: 0, scale: 1, rotateX: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.set(calendarRef.current, {
        autoAlpha: 0,
        y: 95,
        scale: 0.92,
        rotateX: -12,
        transformPerspective: 1200
      })
        .set(".loader-ring", { autoAlpha: 0, y: -14 })
        .set(".loader-sheet-back", { autoAlpha: 0, y: 30, rotate: -4, scale: 0.95 })
        .set(".loader-sheet-mid", { autoAlpha: 0, y: 22, rotate: 3, scale: 0.96 })
        .set(".loader-sheet-front", { autoAlpha: 0, y: 40, rotateX: -16, transformPerspective: 1000 })
        .set(".loader-line", { scaleX: 0, transformOrigin: "left center" })
        .set(".loader-chip", { autoAlpha: 0, y: 8 })
        .set(".loader-title, .loader-subtitle", { autoAlpha: 0, y: 6 })
        .set(".loader-dust", { autoAlpha: 0, scale: 0.2 })
        .to(".loader-ring", { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.08 })
        .to(
          ".loader-sheet-back",
          {
            autoAlpha: 1,
            y: 0,
            rotate: -2,
            scale: 1,
            duration: 0.45
          },
          "-=0.1"
        )
        .to(
          ".loader-sheet-mid",
          {
            autoAlpha: 1,
            y: 0,
            rotate: 1.5,
            scale: 1,
            duration: 0.4
          },
          "-=0.28"
        )
        .to(
          ".loader-sheet-front",
          {
            autoAlpha: 1,
            y: 0,
            rotateX: 0,
            duration: 0.55
          },
          "-=0.2"
        )
        .to(
          ".loader-line",
          {
            scaleX: 1,
            duration: 0.36,
            stagger: 0.08
          },
          "-=0.2"
        )
        .to(
          ".loader-title, .loader-subtitle",
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            stagger: 0.08
          },
          "-=0.28"
        )
        .to(
          ".loader-chip",
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.3,
            stagger: 0.08
          },
          "-=0.2"
        )
        .to(
          ".loader-dust",
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.28,
            stagger: 0.06
          },
          "-=0.2"
        )
        .to(
          ".loader-dust",
          {
            y: -10,
            x: (_idx) => (_idx % 2 === 0 ? -8 : 8),
            autoAlpha: 0,
            duration: 0.55,
            stagger: 0.04
          },
          "+=0.08"
        )
        .to(
          ".intro-stage",
          {
            autoAlpha: 0,
            y: -18,
            duration: 0.4,
            ease: "power2.inOut"
          },
          "-=0.1"
        )
        .call(() => setIntroVisible(false))
        .to(calendarRef.current, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 1,
          ease: "expo.out"
        })
        .from(
          "[data-cal-reveal]",
          {
            y: 28,
            autoAlpha: 0,
            duration: 0.65,
            stagger: 0.11,
            ease: "power3.out"
          },
          "-=0.55"
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  function moveMonth(offset: number) {
    setFlipping(true);
    setActiveMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    window.setTimeout(() => setFlipping(false), 280);
  }

  function onDaySelect(date: Date) {
    const day = startOfDay(date);

    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
      return;
    }

    if (startDate && !endDate) {
      const ordered = clampDateOrder(startDate, day);
      setStartDate(ordered.start);
      setEndDate(ordered.end);
    }
  }

  function clearRange() {
    setStartDate(null);
    setEndDate(null);
  }

  function handleHeroMouseMove(event: React.MouseEvent<HTMLElement>) {
    if (!liquidRef.current) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    gsap.to(liquidRef.current, {
      duration: 0.42,
      ease: "power2.out",
      ["--hover-x" as string]: `${x}%`,
      ["--hover-y" as string]: `${y}%`
    });
  }

  const rootStyle = {
    "--surface": theme.surface,
    "--accent": theme.accent,
    "--accent-soft": theme.accentSoft,
    "--text-strong": theme.textStrong,
    "--text-muted": theme.textMuted
  } as CSSProperties;

  const introBase = {
    background: `radial-gradient(circle at 25% 8%, #ffffff 0%, ${theme.surface} 42%, #dde4ec 100%)`
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#ffffff_0%,#edf2f7_50%,#e2e8f0_100%)] px-2 pb-16 pt-8 text-[var(--text-strong)] sm:px-4"
      style={rootStyle}
    >
      {introVisible ? (
        <div className="intro-stage fixed inset-0 z-50 grid place-items-center overflow-hidden" style={introBase}>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 78% 16%, ${hexToRgba(theme.accent, 0.2)} 0%, transparent 42%)`
            }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 14% 84%, ${hexToRgba(theme.accent, 0.14)} 0%, transparent 40%)`
            }}
          />

          <div className="relative h-[min(84vh,420px)] w-[min(92vw,360px)]">
            <div
              className="absolute left-1/2 top-4 h-1 w-36 -translate-x-1/2 rounded-full shadow-[0_1px_2px_rgba(15,23,42,0.35)] sm:w-44"
              style={{ background: "linear-gradient(90deg, #616b78 0%, #a8b2bf 50%, #66717e 100%)" }}
            />
            <div className="loader-ring absolute left-1/2 top-5 h-4 w-4 -translate-x-[72px] rounded-full border-2 border-slate-500 bg-[#f3f4f6] shadow-[0_1px_2px_rgba(15,23,42,0.18)]" />
            <div className="loader-ring absolute left-1/2 top-5 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-slate-500 bg-[#f3f4f6] shadow-[0_1px_2px_rgba(15,23,42,0.18)]" />
            <div className="loader-ring absolute left-1/2 top-5 h-4 w-4 translate-x-[56px] rounded-full border-2 border-slate-500 bg-[#f3f4f6] shadow-[0_1px_2px_rgba(15,23,42,0.18)]" />

            <div className="loader-sheet-back absolute left-1/2 top-[10.5%] h-[78%] w-[70%] -translate-x-1/2 rounded-md border border-slate-300 bg-[#f6f2ea] shadow-[0_18px_22px_rgba(55,65,81,0.14)]" />
            <div className="loader-sheet-mid absolute left-1/2 top-[11%] h-[78%] w-[70%] -translate-x-1/2 rounded-md border border-slate-300 bg-[#f8f6f0] shadow-[0_18px_22px_rgba(55,65,81,0.16)]" />

            <div className="loader-sheet-front absolute left-1/2 top-[11.5%] h-[78%] w-[70%] -translate-x-1/2 overflow-hidden rounded-md border border-slate-300 bg-[#fcfbf7] shadow-[0_25px_26px_rgba(55,65,81,0.18)]">
              <div
                className="h-[29%]"
                style={{
                  background: `linear-gradient(150deg, ${hexToRgba(theme.accent, 0.38)} 0%, ${hexToRgba(theme.accent, 0.18)} 60%, #e8edf3 100%)`
                }}
              />
              <div className="px-[8%] pt-[8%]">
                <p className="loader-title text-xs font-semibold uppercase tracking-[0.28em]" style={{ color: theme.textMuted }}>
                  {theme.name}
                </p>
                <p className="loader-title mt-1 text-lg font-bold uppercase tracking-[0.08em]" style={{ color: theme.textStrong }}>
                  {monthLabel(activeMonth)}
                </p>
                <p className="loader-subtitle mt-1.5 text-[10px] uppercase tracking-[0.14em] sm:text-[11px]" style={{ color: theme.textMuted }}>
                  Preparing your monthly sheet
                </p>

                <div className="mt-3 space-y-1.5">
                  <div className="loader-line h-[2px] rounded-full bg-slate-300" />
                  <div className="loader-line h-[2px] w-[88%] rounded-full bg-slate-300" />
                  <div className="loader-line h-[2px] w-[78%] rounded-full bg-slate-300" />
                  <div className="loader-line h-[2px] w-[92%] rounded-full bg-slate-300" />
                </div>

                <div className="mt-3 flex gap-2">
                  <span className="loader-chip inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ backgroundColor: hexToRgba(theme.accent, 0.14), color: theme.textStrong }}>
                    Range
                  </span>
                  <span className="loader-chip inline-block rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-700 bg-slate-200/80">
                    Notes
                  </span>
                </div>
              </div>
            </div>

            <span className="loader-dust absolute left-[10%] top-[22%] h-2 w-2 rounded-full" style={{ backgroundColor: hexToRgba(theme.accent, 0.52) }} />
            <span className="loader-dust absolute right-[12%] top-[30%] h-2 w-2 rounded-full" style={{ backgroundColor: hexToRgba(theme.accent, 0.4) }} />
            <span className="loader-dust absolute bottom-[20%] left-[18%] h-1.5 w-1.5 rounded-full bg-slate-400/70" />
            <span className="loader-dust absolute bottom-[16%] right-[18%] h-1.5 w-1.5 rounded-full bg-slate-400/70" />
          </div>
        </div>
      ) : null}

      <div ref={calendarRef} className="mx-auto w-full max-w-[940px] drop-shadow-[0_28px_35px_rgba(25,35,45,0.24)]">
        <div
          data-cal-reveal
          className="mx-auto -mb-[0.3rem] flex w-fit justify-center gap-2 rounded-full bg-[#2a3340] px-3 py-1 max-sm:gap-[0.33rem]"
        >
          {Array.from({ length: 22 }, (_, idx) => (
            <span
              key={idx}
              className="h-[0.9rem] w-[0.6rem] rounded-full border-2 border-[#d8dee6] max-sm:h-[0.78rem] max-sm:w-[0.48rem]"
              aria-hidden="true"
            />
          ))}
        </div>

        <article data-cal-reveal className="w-full overflow-hidden rounded-sm border border-black/10 bg-[var(--surface)]">
          <header
            className="group/liquid relative isolate flex h-[300px] items-end max-md:h-[260px] max-sm:h-[220px]"
            style={{ background: theme.heroBackground }}
            onMouseMove={handleHeroMouseMove}
          >
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(160deg,rgba(7,19,39,0.08)_0%,rgba(7,19,39,0.5)_100%)]" />
            <div
              ref={liquidRef}
              className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/liquid:opacity-100"
              style={
                {
                  "--hover-x": "50%",
                  "--hover-y": "38%",
                  background: `radial-gradient(circle at var(--hover-x) var(--hover-y), ${hexToRgba(theme.accent, 0.46)} 0%, ${hexToRgba(theme.accent, 0.2)} 24%, transparent 54%), radial-gradient(circle at calc(var(--hover-x) - 22%) calc(var(--hover-y) + 18%), ${hexToRgba(theme.accent, 0.2)} 0%, transparent 36%), radial-gradient(circle at calc(var(--hover-x) + 20%) calc(var(--hover-y) - 16%), ${hexToRgba(theme.accent, 0.16)} 0%, transparent 34%)`,
                  mixBlendMode: "screen"
                } as CSSProperties
              }
            />
            <div
              className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/liquid:animate-liquid-drift group-hover/liquid:opacity-100"
              style={{
                background: `linear-gradient(118deg, transparent 20%, ${hexToRgba(theme.accent, 0.18)} 48%, transparent 72%)`
              }}
            />

            <div data-cal-reveal className="z-[2] mb-8 ml-auto pr-8 text-right text-white max-sm:mb-4 max-sm:pr-4">
              <p className="text-[1.35rem] font-bold">{activeMonth.getFullYear()}</p>
              <h2 className="my-1 text-[clamp(1.65rem,3vw,2.45rem)] uppercase tracking-[0.06em]">
                {monthLabel(activeMonth)}
              </h2>
              <p className="text-[0.92rem] tracking-[0.03em]">{theme.name} Collection</p>
            </div>

            <div className="absolute bottom-[-1px] left-0 z-[1] h-[76px] w-[56%] bg-[var(--accent)] [clip-path:polygon(0_0,100%_60%,100%_100%,0%_100%)]" />
            <div className="absolute bottom-[-1px] right-0 z-[1] h-[76px] w-[56%] bg-[var(--accent)] [clip-path:polygon(0_60%,100%_0,100%_100%,0_100%)]" />
          </header>

          <div data-cal-reveal className="grid grid-cols-[0.95fr_1.35fr] gap-4 p-4 max-md:grid-cols-1 max-sm:gap-3 max-sm:p-3">
            <aside className="rounded-xl border border-slate-900/10 bg-white/80 p-4">
              <h3 className="text-[1.1rem]">Notes</h3>
              <p className="mb-2 mt-4 text-[0.84rem] font-semibold uppercase tracking-[0.03em] text-[var(--text-muted)]">
                Month memo
              </p>
              <textarea
                value={monthNoteValue}
                onChange={(event) =>
                  setMonthNotes((prev) => ({ ...prev, [monthKey]: event.target.value }))
                }
                placeholder="Key events, reminders, or goals for the month"
                aria-label="Monthly notes"
                className="min-h-[90px] w-full resize-y rounded-[0.65rem] border border-slate-900/15 bg-white p-3 text-inherit"
              />

              <p className="mb-2 mt-4 text-[0.84rem] font-semibold uppercase tracking-[0.03em] text-[var(--text-muted)]">
                Selected range
              </p>
              <p className="min-h-[1.3rem] text-[0.95rem]">{buildRangeLabel(startDate, endDate)}</p>
              <textarea
                value={rangeNoteValue}
                onChange={(event) => {
                  if (!rangeKey) {
                    return;
                  }

                  setRangeNotes((prev) => ({
                    ...prev,
                    [rangeKey]: event.target.value
                  }));
                }}
                placeholder={
                  rangeKey
                    ? "Attach a note to this selected date range"
                    : "Select a date range to add a range note"
                }
                disabled={!rangeKey}
                aria-label="Range notes"
                className="min-h-[90px] w-full resize-y rounded-[0.65rem] border border-slate-900/15 bg-white p-3 text-inherit disabled:cursor-not-allowed disabled:opacity-60"
              />
            </aside>

            <div className="rounded-xl border border-slate-900/10 bg-white/80 p-4">
              <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 max-sm:grid-cols-2">
                <button
                  onClick={() => moveMonth(-1)}
                  aria-label="Previous month"
                  className="cursor-pointer rounded-full bg-[var(--accent)] px-4 py-2 font-semibold text-white"
                >
                  Prev
                </button>
                <div className="max-sm:order-[-1] max-sm:col-span-2">
                  <h3>{monthLabel(activeMonth)}</h3>
                  <p className="mt-1 text-[0.88rem] text-[var(--text-muted)]">Pick start + end dates</p>
                </div>
                <button
                  onClick={() => moveMonth(1)}
                  aria-label="Next month"
                  className="cursor-pointer rounded-full bg-[var(--accent)] px-4 py-2 font-semibold text-white"
                >
                  Next
                </button>
              </div>

              <div className="mt-4 flex gap-3 max-sm:flex-wrap">
                <button
                  onClick={() => setThemeIndex((idx) => (idx + 1) % THEMES.length)}
                  type="button"
                  className="cursor-pointer rounded-full bg-[var(--accent)] px-4 py-2 font-semibold text-white"
                >
                  Switch theme
                </button>
                <button
                  onClick={clearRange}
                  type="button"
                  className="cursor-pointer rounded-full bg-slate-700 px-4 py-2 font-semibold text-white"
                >
                  Clear range
                </button>
              </div>

              <div className={`mt-4 origin-top ${flipping ? "animate-calendar-flip" : ""}`}>
                <div className="grid grid-cols-7 pb-2 text-center text-xs font-semibold uppercase tracking-[0.04em] text-[var(--text-muted)]">
                  {WEEK_DAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {days.map(({ date, inCurrentMonth }) => {
                    const isStart = sameDay(date, startDate);
                    const isEnd = sameDay(date, endDate);
                    const inRange = dateBetween(date, startDate, endDate);
                    const isToday = sameDay(date, new Date());
                    const isRangeEdge = isStart || isEnd;

                    const className = [
                      "relative min-h-[2.45rem] cursor-pointer rounded-[0.55rem] border-none bg-transparent text-[var(--text-strong)] hover:bg-[#eef4fa] max-sm:min-h-[2.2rem]",
                      !inRange && !isRangeEdge && !inCurrentMonth ? "text-slate-400" : "",
                      !inRange && !isRangeEdge && isWeekend(date) ? "text-[var(--accent)]" : "",
                      inRange ? "!rounded-none !bg-[var(--accent-soft)] !text-[var(--text-strong)]" : "",
                      isStart
                        ? "!rounded-r-none !rounded-l-[0.7rem] !bg-[var(--accent)] !text-white hover:!bg-[var(--accent)]"
                        : "",
                      isEnd
                        ? "!rounded-l-none !rounded-r-[0.7rem] !bg-[var(--accent)] !text-white hover:!bg-[var(--accent)]"
                        : "",
                      isStart && isEnd ? "!rounded-[0.7rem]" : ""
                    ].join(" ");

                    return (
                      <button
                        key={toDateKey(date)}
                        className={className}
                        onClick={() => onDaySelect(date)}
                        aria-label={date.toDateString()}
                      >
                        {isToday ? (
                          <span className="pointer-events-none absolute inset-[0.28rem] rounded-[0.45rem] border-2 border-[var(--accent)]" />
                        ) : null}
                        <span className="relative z-[2] font-semibold">{date.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </article>

      </div>

    </section>
  );
}
