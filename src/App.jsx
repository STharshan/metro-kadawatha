import { useEffect, useMemo, useState } from "react";

/* ---------- Colors sampled from your reference image ---------- */
const BLUE = "#04254e"; // display panels and highlights
const GOLD = "#eea508"; // header stripe, labels, icon, chevrons

/* ---------- Timetable (24h) ---------- */
const TIMETABLE = [
  { bus: "NE 6540", arrival: "04:45", start: "05:00" },
  { bus: "NE 5236", arrival: "05:15", start: "05:30" },
  { bus: "NE 5234", arrival: "05:45", start: "06:00" },
  { bus: "NE 6492", arrival: "06:10", start: "06:20" },
  { bus: "NE 6501", arrival: "06:30", start: "06:40" },
  { bus: "NE 6593", arrival: "06:50", start: "07:00" },
  { bus: "NE 5208", arrival: "07:10", start: "07:20" },
  { bus: "NE 5232", arrival: "07:30", start: "07:40" },
  { bus: "NE 6540", arrival: "09:15", start: "09:30" },
  { bus: "NE 5236", arrival: "09:45", start: "10:00" },
  { bus: "NE 5234", arrival: "10:45", start: "11:00" },
  { bus: "NE 6492", arrival: "11:45", start: "12:00" },
  { bus: "NE 6501", arrival: "12:45", start: "13:00" },
  { bus: "NE 6593", arrival: "13:15", start: "13:30" },
  { bus: "NE 5208", arrival: "15:15", start: "15:30" },
  { bus: "NE 5232", arrival: "16:15", start: "16:30" },
  { bus: "NE 6540", arrival: "16:45", start: "17:00" },
  { bus: "NE 5236", arrival: "17:15", start: "17:30" },
  { bus: "NE 5234", arrival: "17:45", start: "18:00" },
];

const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const pad = (n) => String(n).padStart(2, "0");

/* All sizes are in cqw (% of the display's own width), so the layout is the
   same on every screen and simply scales up/down. */
const fs = (v) => ({ fontSize: `${v}cqw` });

const Label = ({ children }) => (
  <p className="font-bold uppercase leading-none" style={{ ...fs(2), color: GOLD, letterSpacing: "0.08em" }}>
    {children}
  </p>
);

const TopValue = ({ children }) => (
  <p className="mt-[1.2cqw] font-extrabold uppercase leading-none text-white whitespace-nowrap" style={fs(4.3)}>
    {children}
  </p>
);

const Icon = () => (
  <svg viewBox="0 0 48 48" fill="none" stroke={GOLD} strokeWidth="3.5" style={{ width: "11cqw", height: "11cqw" }}>
    <rect x="4" y="7" width="31" height="31" rx="4" />
    <path d="M4 17h31M13 3v7M26 3v7" strokeLinecap="round" />
    <path d="M11 25h4M19 25h4M11 31h4" strokeLinecap="round" />
    <circle cx="34" cy="34" r="10" fill="#000" />
    <path d="M34 28v6l4 3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);


const Chevrons = () => (
  <svg className="arrow-flow" viewBox="0 0 32 32" fill="none" stroke={GOLD} strokeWidth="3.5" style={{ width: "6cqw", height: "6cqw" }}>
    <path d="M5 6l10 10-10 10M17 6l10 10-10 10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function TerminalDisplay({
  bay = "B0",
  route = "CM03",
  destination = "Makumbura",
  timetable = TIMETABLE,
}) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const nowMin = now.getHours() * 60 + now.getMinutes();

  const upcoming = useMemo(
    () =>
      [...timetable]
        .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
        .filter((t) => toMinutes(t.start) > nowMin),
    [timetable, nowMin]
  );

  const current = upcoming[0];
  const next = upcoming[1];
  const clock = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

   return (
      <div className="terminal-page flex min-h-screen w-full items-center justify-center bg-neutral-900 p-2 sm:p-6">
      {/* Display: fixed 368:121 ratio like your image, scales with width */}
      <div
        className="w-full max-w-[1400px] select-none overflow-hidden text-white"
        style={{ containerType: "inline-size", aspectRatio: "368 / 121" }}
      >
        <div className="flex h-full flex-col">
          {/* ===== Top row ===== */}
          <div className="flex" style={{ height: "41.3%", borderBottom: `0.5cqw solid ${GOLD}` }}>
            {/* Bay block */}
            <div
              className="flex items-center justify-center"
              style={{
                width: "25.5%",
                height: "100%",
                background: GOLD,
                clipPath: "polygon(0 0, 78% 0, 100% 50%, 78% 100%, 0 100%)",
                padding: "1cqw 2cqw 1cqw 1cqw",
              }}
            >
              <img
                src="/lanka-metro-logo.png"
                alt="Lanka Metro"
                className="h-full w-full object-contain"
                style={{ transform: "scale(1.18)" }}
              />
            </div>

            {/* Route | Destination | Bus no */}
            <div className="grid flex-1" style={{ gridTemplateColumns: "30fr 50fr 35fr" }}>
              {[
                ["Route", route],
                ["Destination", destination],
                ["Bus No", current ? current.bus.replace(" ", "-") : "—"],
              ].map(([label, value], i) => (
                <div key={label} className="relative flex flex-col justify-center" style={{ paddingLeft: "2.3cqw" , paddingRight: "2.3cqw" }}>
                  {i > 0 && (
                    <span className="absolute left-0 w-px bg-white/70" style={{ top: "22%", height: "56%" }} />
                  )}
                  <Label>{label}</Label>
                  <TopValue>
                    <span
                      className={label === "Bus No" ? "blink-bg" : undefined}
                      style={label === "Destination" ? { fontSize: "1.35em" } : undefined}
                    >
                      {value}
                    </span>
                  </TopValue>
                </div>
              ))}
            </div>
          </div>

          {/* ===== Bottom row ===== */}
          <div className="bottom-row grid flex-1 items-center">
            {/* Icon */}
            <div className="flex justify-center">
              <Icon />
            </div>

            {/* Departure */}
            <div className="p-10">
              <Label>Departure</Label>
              <p className="mt-[1.2cqw] font-extrabold leading-none text-[#eea508]" style={fs(7.5)}>
                {current ? current.start : "--:--"}
              </p>
            </div>

            {/* >> */}
            <div className="flex justify-center p-5">
              <Chevrons />
            </div>

            {/* Next bus */}
            <div className="p-10">
              <Label>Next Bus</Label>
              <p className="mt-[1.2cqw] font-extrabold leading-none text-[#eea508]" style={fs(9.5)}>
                <span className="blink-bg">{next ? next.start : "--:--"}</span>
              </p>
            </div>

            {/* Dash */}
            <div>
              <span className="block font-extrabold leading-none text-[#eea508]" style={fs(5.5)}>
                –
              </span>
            </div>
              
            {/* Clock */}
            <div className="p-10">
              <Label>Time</Label>
              <p
                className="mt-[1.2cqw] font-bold leading-none tabular-nums whitespace-nowrap"
              style={{ ...fs(2.7), color: GOLD }}
              >
                {clock}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
