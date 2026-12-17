// Small two-ink drawings for the tool index. All coordinates use the same 48-unit plate.
const plates = {
  "/tonight": <>
    <path d="M6 33H43M12 37H31M31 7a15 15 0 1 0 9 22A16 16 0 0 1 31 7Z"/>
    <path stroke="currentColor" d="M25 8a17 17 0 0 0-9 22m5-20a17 17 0 0 0-7 16"/>
    <circle cx="36" cy="16" r="1" fill="currentColor"/>
  </>,
  "/universe": <g transform="rotate(-32 24 24)">
    {[0,180].map(a=><g key={a} transform={`rotate(${a} 24 24)`}>
      <path d="M24 24C14 22 18 14 29 14S49 24 39 31C34 35 23 37 14 34"/>
      <path strokeDasharray=".5 2.5" d="M24 24C10 20 22 9 35 13S49 30 38 35"/>
    </g>)}
    <ellipse cx="24" cy="24" rx="5" ry="2" fill="currentColor"/>
  </g>,
  "/compare": <>
    <circle cx="12" cy="26" r="7"/><circle cx="32" cy="21" r="12"/>
    <path d="M35 10q-17 9 0 22M6 37h38M6 35v4m13-4v4m25-4v4" stroke="currentColor"/>
  </>,
  "/time-machine": <>
    <path d="M9 25a15 15 0 1 0 6-13l-4 4m0-7v7h7M24 10v3m14 12h-3M24 39v-3"/>
    <path stroke="currentColor" d="M24 16v9l8 5M5 22h10M3 26h9M6 30h9"/>
  </>,
  "/solar-system": <g transform="rotate(-26 24 24)">
    {[10,16,22].map(r=><ellipse key={r} cx="24" cy="24" rx={r} ry={r*.57}/>)}
    <circle cx="24" cy="24" r="3" fill="currentColor"/>
    <circle cx="40" cy="24" r="2" fill="currentColor"/><circle cx="12" cy="34.5" r="1.5" fill="currentColor"/>
  </g>,
  "/iss": <g transform="rotate(-34 24 24)">
    <path d="M4 24h40M21 17h6v14h-6Zm3-4v4m0 14v4"/>
    {[8,32].map(x=><path key={x} stroke="currentColor" d={`M${x} 11h8v26h-8ZM${x} 17h8m-8 14h8m-4-20v26`}/>)}
  </g>,
  "/stargazing": <>
    <path d="M4 36a20 20 0 0 1 40 0ZM10 36a14 14 0 0 1 28 0M24 16v20" strokeDasharray="2 3"/>
    <path stroke="currentColor" d="m9 24 10 3 9-14 11 6"/>
    {[[9,24],[19,27],[28,13],[39,19]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.6" fill="currentColor"/>)}
  </>,
  "/black-hole": <g transform="rotate(-15 24 24)">
    <circle cx="24" cy="24" r="11"/>
    <path stroke="currentColor" d="M13 23C-17 27 26 35 44 25Q49 22 35 22M4 24Q24 29 44 24"/>
    <path d="M9 23a15 15 0 0 1 30 0M11 23a13 13 0 0 1 26 0" strokeDasharray="1 2"/>
  </g>,
};

export default function ToolSketch({ path }) {
  return <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden="true"
    stroke="var(--paper)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">{plates[path]}</svg>;
}
