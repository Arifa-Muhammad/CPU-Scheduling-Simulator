import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  BarChart3,
  Play,
  Layers,
  Zap,
  Clock,
  CheckCircle2,
  Sun,
  Moon,
  BookOpen,
} from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { useTheme } from '../context/ThemeContext';
import { Logo } from '../components/layout/Logo';
import { BackendStatusBadge } from '../components/common/BackendStatusBadge';

const FEATURES = [
  {
    icon: Cpu,
    title: 'Real C++17 Scheduling Engine',
    description:
      'Every schedule, preemption, context switch, and metric is computed by a modular C++ REST backend — never mocked in the browser.',
  },
  {
    icon: Layers,
    title: 'Interactive Gantt Timeline',
    description:
      'Inspect exact execution slices, hover for duration and share, see CPU idle periods clearly, and export publication-ready PNG charts.',
  },
  {
    icon: Play,
    title: 'Step-by-Step Decision Replay',
    description:
      'Play, pause, scrub, or step through each dispatch and preemption with live ready queues and plain-English reasoning.',
  },
  {
    icon: BarChart3,
    title: 'Side-by-Side Comparison',
    description:
      'Run all six algorithms on the exact same process dataset and compare waiting, turnaround, response time, and CPU utilization.',
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Define Processes',
    text: 'Add processes manually, edit values, import JSON, or load classic OS textbook datasets.',
  },
  {
    step: '02',
    title: 'Choose Algorithm & Mode',
    text: 'Select FCFS, SJF, SRTF, Priority (NP/P), or Round Robin with custom time quantum and priority rules.',
  },
  {
    step: '03',
    title: 'Simulate via C++ Engine',
    text: 'The React app sends your workload to the C++ REST API, which returns segments, steps, and exact metrics.',
  },
  {
    step: '04',
    title: 'Analyze & Compare',
    text: 'Replay every decision step-by-step, export CSV/PNG reports, and compare trade-offs across algorithms.',
  },
];

const FALLBACK_ALGOS = [
  { id: 'FCFS', name: 'First Come First Serve', preemptive: false, description: 'Runs jobs in strict arrival order.' },
  { id: 'SJF', name: 'Shortest Job First', preemptive: false, description: 'Picks the shortest burst among ready processes.' },
  { id: 'SRTF', name: 'Shortest Remaining Time First', preemptive: true, description: 'Preemptive SJF minimizing waiting time.' },
  { id: 'PRIORITY_NP', name: 'Priority (Non-Preemptive)', preemptive: false, description: 'Dispatches the highest-priority ready job to completion.' },
  { id: 'PRIORITY_P', name: 'Priority (Preemptive)', preemptive: true, description: 'Interrupts running work when an urgent job arrives.' },
  { id: 'RR', name: 'Round Robin', preemptive: true, description: 'Fair circular time-sliced execution using a quantum.' },
];

export function LandingPage() {
  const { algorithms } = useSimulation();
  const { theme, toggleTheme } = useTheme();
  const displayAlgos = algorithms.length > 0 ? algorithms : FALLBACK_ALGOS;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/85 dark:bg-[#0b1120]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="focus:outline-none">
            <Logo />
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <BackendStatusBadge compact />
            </div>
            <Link to="/learn" className="btn-ghost hidden sm:inline-flex">
              Learn OS
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link to="/dashboard" className="btn-primary py-2 px-3.5 text-xs sm:text-sm">
              Open App
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Understand CPU Scheduling Visually.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Explore how operating systems decide which process gets the CPU next. Build custom
              workloads, run six classic scheduling algorithms on a real C++ backend, and inspect
              every preemption, queue transition, and metric interactively.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/processes" className="btn-primary px-6 py-3 text-sm sm:text-base">
                Start Simulation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#algorithms" className="btn-secondary px-6 py-3 text-sm sm:text-base">
                Explore Algorithms
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />6 OS Algorithms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-blue-500" />C++17 REST Engine
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-violet-500" />Step-by-Step Replay
              </span>
            </div>
          </div>

          {/* Illustrative architecture preview card (clearly labeled as static concept diagram, NOT fake simulation metrics) */}
          <div className="lg:col-span-5">
            <div className="card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Full-Stack Execution Flow
                </span>
                <span className="badge-blue">Concept Preview</span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200/70 dark:border-slate-800">
                  <span className="h-8 w-8 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-mono text-xs font-bold">
                    UI
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">React + Vite Dashboard</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Process editor, Gantt timeline, charts</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200/70 dark:border-slate-800">
                  <span className="h-8 w-8 rounded-md bg-violet-600/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-mono text-xs font-bold">
                    API
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">REST JSON Layer (cpp-httplib)</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">POST /api/simulate &amp; /api/compare</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200/70 dark:border-slate-800">
                  <span className="h-8 w-8 rounded-md bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-mono text-xs font-bold">
                    C++
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Core Scheduling Engine</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Verified FCFS, SJF, SRTF, Priority, RR</p>
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400 mb-2">
                  Sample Timeline Structure
                </p>
                <div className="flex h-8 rounded-lg overflow-hidden text-[11px] font-bold text-white border border-slate-200 dark:border-slate-700">
                  <div className="w-[26%] bg-blue-600 flex items-center justify-center">P1</div>
                  <div className="w-[18%] bg-violet-600 flex items-center justify-center">P2</div>
                  <div className="w-[12%] gantt-idle-pattern text-slate-500 dark:text-slate-400 flex items-center justify-center">Idle</div>
                  <div className="w-[24%] bg-teal-600 flex items-center justify-center">P3</div>
                  <div className="w-[20%] bg-orange-600 flex items-center justify-center">P4</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why CPU Scheduling Matters */}
      <section className="border-y border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0f172a]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Why CPU Scheduling Matters
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Modern computers run hundreds of processes concurrently on a limited number of CPU
              cores. The OS scheduler decides who runs next — directly shaping responsiveness,
              throughput, fairness, and whether critical tasks finish on time.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card p-5">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Algorithms */}
      <section id="algorithms" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Supported Scheduling Algorithms
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Non-preemptive and preemptive strategies implemented with accurate OS textbook semantics.
            </p>
          </div>
          <Link to="/learn" className="btn-secondary text-xs py-2 px-3.5 self-start sm:self-auto">
            <BookOpen className="w-3.5 h-3.5" />
            Read Formulas &amp; Guide
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayAlgos.map((alg) => (
            <div key={alg.id} className="card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                    {alg.id}
                  </span>
                  <span className={alg.preemptive ? 'badge-violet' : 'badge-blue'}>
                    {alg.preemptive ? 'Preemptive' : 'Non-Preemptive'}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{alg.name}</h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {alg.description}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {alg.timeComplexity ? `Complexity: ${alg.timeComplexity}` : 'C++ Engine'}
                </span>
                <Link
                  to="/processes"
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  Try it <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0f172a]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-10">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW.map((item) => (
              <div key={item.step}>
                <span className="font-mono text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link to="/processes" className="btn-primary px-6 py-3">
              Launch Simulator
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/compare" className="btn-secondary px-6 py-3">
              Compare Algorithms
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
        CPU Scheduler OS Studio — Academic Operating Systems Simulator (React + Vite + C++17 REST API)
      </footer>
    </div>
  );
}
