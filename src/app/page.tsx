const features = [
  {
    number: "01",
    title: "Solve graph challenges",
    description:
      "Choose the edges that connect every vertex with the smallest possible total weight.",
  },
  {
    number: "02",
    title: "Understand every move",
    description:
      "Learn why an edge belongs in the tree — and why another edge would create a cycle.",
  },
  {
    number: "03",
    title: "Keep getting better",
    description:
      "Build your skills through calibrated levels, saved progress, and meaningful achievements.",
  },
];

function MiniGraph() {
  const nodes = [
    { id: "A", x: 55, y: 72 },
    { id: "B", x: 190, y: 34 },
    { id: "C", x: 325, y: 83 },
    { id: "D", x: 112, y: 205 },
    { id: "E", x: 270, y: 205 },
  ];
  const edges = [
    { a: "A", b: "B", w: 4, selected: true },
    { a: "B", b: "C", w: 3, selected: true },
    { a: "A", b: "D", w: 2, selected: true },
    { a: "D", b: "E", w: 5, selected: true },
    { a: "C", b: "E", w: 6, selected: false },
    { a: "B", b: "D", w: 7, selected: false },
    { a: "B", b: "E", w: 8, selected: false },
  ];

  return (
    <svg viewBox="0 0 380 250" role="img" aria-label="Example weighted graph">
      {edges.map((edge) => {
        const from = nodes.find((node) => node.id === edge.a)!;
        const to = nodes.find((node) => node.id === edge.b)!;
        const mx = (from.x + to.x) / 2;
        const my = (from.y + to.y) / 2;
        return (
          <g key={edge.a + edge.b}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={edge.selected ? "#8b63e6" : "#d9d2e8"}
              strokeWidth={edge.selected ? 4 : 2}
              strokeLinecap="round"
            />
            <rect x={mx - 13} y={my - 12} width="26" height="23" rx="8" fill="white" stroke="#e8e1f4" />
            <text x={mx} y={my + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#5b438a">{edge.w}</text>
          </g>
        );
      })}
      {nodes.map((node) => (
        <g key={node.id}>
          <circle cx={node.x} cy={node.y} r="19" fill="#7546d8" stroke="white" strokeWidth="4" />
          <text x={node.x} y={node.y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="white">{node.id}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <a href="/" className="flex items-center gap-3 font-bold tracking-tight text-xl">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#7546d8] text-white">M</span>
          <span>MST <span className="text-[#7546d8]">Quest</span></span>
        </a>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <a href="#how-it-works" className="hidden rounded-lg px-4 py-2 text-[#766d86] hover:bg-[#f7f4ff] sm:block">How it works</a>
          <a href="#about" className="rounded-lg border border-[#e6def8] px-4 py-2 text-[#5930b5] hover:bg-[#f7f4ff]">About</a>
          <button className="rounded-lg bg-[#7546d8] px-5 py-2.5 text-white shadow-sm hover:bg-[#5930b5]">Sign in</button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-12 md:grid-cols-[1.05fr_0.95fr] md:pt-20">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#e6def8] bg-[#faf8ff] px-3 py-1.5 text-xs font-bold text-[#6842bd]">
            <span className="h-2 w-2 rounded-full bg-[#8b63e6]" />
            A better way to master graph algorithms
          </div>
          <h1 className="max-w-xl text-5xl font-black leading-[1.08] tracking-tight text-[#241b35] sm:text-6xl">
            Connect the dots. <span className="text-[#7546d8]">Master the challenge.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-[#766d86]">
            Learn Minimum Spanning Trees by solving real graph challenges.
            Think strategically, spot cycles, and discover the logic behind every edge.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button className="rounded-xl bg-[#7546d8] px-6 py-3.5 font-bold text-white shadow-lg shadow-purple-200 transition hover:-translate-y-0.5 hover:bg-[#5930b5]">
              Start your quest <span aria-hidden="true">→</span>
            </button>
            <a href="#how-it-works" className="rounded-xl px-5 py-3.5 font-bold text-[#5930b5] hover:bg-[#f7f4ff]">Explore the platform</a>
          </div>
          <p className="mt-8 text-xs font-medium tracking-wide text-[#9a91a8]">PRACTICE WITH PURPOSE · PROGRESS WITH PROOF</p>
        </div>

        <div className="relative">
          <div className="absolute -inset-5 rounded-[2rem] bg-[#f4efff] blur-2xl" />
          <div className="relative rounded-3xl border border-[#e9e1f7] bg-white p-5 shadow-[0_24px_80px_-35px_rgba(91,48,181,0.35)] sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9a8bb4]">A glimpse of the game</p>
                <h2 className="mt-1 text-lg font-extrabold">Build the minimum tree</h2>
              </div>
              <span className="rounded-lg bg-[#f3efff] px-3 py-1.5 text-xs font-bold text-[#6842bd]">Preview</span>
            </div>
            <div className="mt-5 rounded-2xl bg-[#fcfbff] p-3 sm:p-5"><MiniGraph /></div>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-[#766d86]">Example graph · 5 vertices</span>
              <span className="font-bold text-[#6842bd]">Selected tree: 14</span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs text-[#766d86]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#8b63e6]" /> Selected edge
              <span className="ml-3 h-2.5 w-2.5 rounded-full bg-[#d9d2e8]" /> Available edge
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-[#eee8f8] bg-[#fcfbff]">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#7546d8]">The experience</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight">More than memorizing an algorithm.</h2>
            <p className="mt-3 leading-7 text-[#766d86]">Build intuition through decisions, feedback, and challenges that grow with the course.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.number} className="rounded-2xl border border-[#e9e1f7] bg-white p-6">
                <span className="text-sm font-black text-[#a58bdd]">{feature.number}</span>
                <h3 className="mt-5 text-lg font-extrabold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#766d86]">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer id="about" className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-[#766d86] sm:flex-row sm:items-center sm:justify-between">
        <p><span className="font-bold text-[#241b35]">MST Quest</span> · Made by Bob</p>
        <div className="flex gap-5">
          <a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp" target="_blank" rel="noreferrer">GitHub</a>
          <a className="hover:text-[#7546d8]" href="https://github.com/yitbu-cpp/MST-quest" target="_blank" rel="noreferrer">Repository</a>
          <span className="text-[#a59cad]">Telegram link coming soon</span>
        </div>
      </footer>
    </main>
  );
}
