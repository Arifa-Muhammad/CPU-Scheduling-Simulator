import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calculator } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const CONCEPTS = [
  {
    term: 'What is CPU Scheduling?',
    explanation:
      'CPU scheduling is how the operating system decides which ready process gets to use the CPU next. It keeps the CPU busy, minimizes waiting time, and ensures fair responsiveness across running programs.',
  },
  {
    term: 'What is a Process?',
    explanation:
      'A process is a program in execution. In scheduling simulations, each process is described by its ID, when it arrives, how long it needs the CPU (burst time), and optionally its priority.',
  },
  {
    term: 'Arrival Time (AT)',
    explanation:
      'The moment a process enters the ready queue and becomes eligible for CPU execution.',
  },
  {
    term: 'Burst Time (BT)',
    explanation:
      'The total amount of CPU time a process needs to complete its execution (must be greater than zero).',
  },
  {
    term: 'Completion Time (CT)',
    explanation:
      'The clock time when a process completely finishes all of its required CPU burst time.',
  },
  {
    term: 'Turnaround Time (TAT)',
    explanation:
      'The total elapsed time from when a process arrives until it finishes. Formula: TAT = Completion Time − Arrival Time.',
  },
  {
    term: 'Waiting Time (WT)',
    explanation:
      'The total time a process spends sitting in the ready queue waiting for the CPU. Formula: WT = Turnaround Time − Burst Time.',
  },
  {
    term: 'Response Time (RT)',
    explanation:
      'How quickly a process first starts running after arriving. Crucial for interactive apps. Formula: RT = First Start Time − Arrival Time.',
  },
  {
    term: 'Preemptive vs. Non-Preemptive',
    explanation:
      'In Non-Preemptive scheduling (FCFS, SJF, Priority NP), once a process gets the CPU it runs until it finishes. In Preemptive scheduling (SRTF, Priority P, Round Robin), the OS can pause a running process to give the CPU to a higher-priority, shorter, or next-turn process.',
  },
  {
    term: 'Context Switching',
    explanation:
      'The act of saving the CPU state of the currently running process and loading the state of the next process. Necessary for multitasking, but too many switches add overhead in real operating systems.',
  },
  {
    term: 'CPU Idle Time',
    explanation:
      'Intervals where no process is ready to run, leaving the CPU unused. Higher idle gaps lower CPU utilization.',
  },
];

const FORMULAS = [
  { label: 'Turnaround Time', formula: 'TAT = CT − AT' },
  { label: 'Waiting Time', formula: 'WT = TAT − BT' },
  { label: 'Response Time', formula: 'RT = First Start Time − AT' },
  { label: 'Makespan', formula: 'max(CT) − min(AT)' },
  { label: 'CPU Utilization', formula: '(Total Busy Time / Makespan) × 100%' },
  { label: 'Throughput', formula: 'Number of Processes / Makespan' },
];

export function LearnPage() {
  const { algorithms } = useSimulation();

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Learn CPU Scheduling
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Clear, student-friendly explanations of Operating Systems scheduling terms, formulas, and algorithms.
          </p>
        </div>
        <Link to="/processes" className="btn-primary self-start sm:self-auto">
          Practice in Simulator
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Formulas */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Calculator className="w-4 h-4 text-blue-500" />
          Key Performance Formulas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FORMULAS.map((f) => (
            <div key={f.label} className="card p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {f.label}
              </div>
              <div className="mt-2 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-500/10 rounded-lg px-3 py-2">
                {f.formula}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Note: Following this project&apos;s backend convention in <code className="font-mono">Metrics.cpp</code>,
          makespan spans from the earliest process arrival to the latest completion. Idle gaps <em>between</em> processes count toward idle time and CPU utilization.
        </p>
      </section>

      {/* Core OS Terms */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-violet-500" />
          Essential Terminology
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CONCEPTS.map((c) => (
            <div key={c.term} className="card p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{c.term}</h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {c.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Algorithm Deep Dive from live backend catalog */}
      {algorithms.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Algorithm Cheat Sheet
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {algorithms.map((alg) => (
              <div key={alg.id} className="card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {alg.name}
                  </h3>
                  <span className={alg.preemptive ? 'badge-violet' : 'badge-blue'}>
                    {alg.preemptive ? 'Preemptive' : 'Non-Preemptive'}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {alg.description}
                </p>
                <div className="text-xs space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong className="text-emerald-600 dark:text-emerald-400">Best for:</strong> {alg.bestFor}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong className="text-amber-600 dark:text-amber-400">Trade-off:</strong> {alg.tradeOff}
                  </p>
                  <p className="font-mono text-slate-500 dark:text-slate-400">
                    Time Complexity: {alg.timeComplexity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
