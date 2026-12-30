import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkHealth, fetchAlgorithms, runComparison, runSimulation } from '../services/api';

const SimulationContext = createContext(null);

const PROCESSES_KEY = 'cpu-scheduler-processes';
const HISTORY_KEY = 'cpu-scheduler-history';

function loadStored(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function SimulationProvider({ children }) {
  const [processes, setProcesses] = useState(() => loadStored(PROCESSES_KEY, []));
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('FCFS');
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [lowerNumberIsHigherPriority, setLowerNumberIsHigherPriority] = useState(true);

  const [algorithms, setAlgorithms] = useState([]);
  const [backendStatus, setBackendStatus] = useState('checking'); // checking | online | offline
  const [backendError, setBackendError] = useState(null);

  const [currentResult, setCurrentResult] = useState(null);
  const [comparisonResults, setComparisonResults] = useState([]);
  const [history, setHistory] = useState(() => loadStored(HISTORY_KEY, []));

  const [loading, setLoading] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(PROCESSES_KEY, JSON.stringify(processes));
    } catch {
      // Ignore storage quota errors.
    }
  }, [processes]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 12)));
    } catch {
      // Ignore storage quota errors.
    }
  }, [history]);

  const refreshBackend = useCallback(async () => {
    setBackendStatus('checking');
    setBackendError(null);
    try {
      await checkHealth();
      const list = await fetchAlgorithms();
      setAlgorithms(list);
      setBackendStatus('online');
    } catch (err) {
      setBackendStatus('offline');
      setBackendError(err.message);
    }
  }, []);

  useEffect(() => {
    refreshBackend();
  }, [refreshBackend]);

  const addProcess = (proc) => {
    setProcesses((prev) => [...prev, proc]);
  };

  const updateProcess = (originalId, updated) => {
    setProcesses((prev) => prev.map((p) => (p.id === originalId ? updated : p)));
  };

  const deleteProcess = (id) => {
    setProcesses((prev) => prev.filter((p) => p.id !== id));
  };

  const clearProcesses = () => {
    setProcesses([]);
  };

  const replaceProcesses = (list) => {
    setProcesses(list);
  };

  const executeSimulation = async (overrides = {}) => {
    const alg = overrides.algorithm || selectedAlgorithm;
    const tq = overrides.timeQuantum ?? timeQuantum;
    const lowerPri = overrides.lowerNumberIsHigherPriority ?? lowerNumberIsHigherPriority;
    const procs = overrides.processes || processes;

    setLoading(true);
    setError(null);
    try {
      const payload = {
        algorithm: alg,
        processes: procs.map((p) => ({
          id: p.id,
          arrivalTime: Number(p.arrivalTime),
          burstTime: Number(p.burstTime),
          priority: Number(p.priority),
        })),
        timeQuantum: Number(tq),
        lowerNumberIsHigherPriority: Boolean(lowerPri),
      };
      const result = await runSimulation(payload);
      setCurrentResult(result);
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          timestamp: new Date().toISOString(),
          algorithm: result.algorithm,
          algorithmName: result.algorithmName,
          processCount: result.processResults.length,
          timeQuantum: result.timeQuantum,
          metrics: result.metrics,
          result,
        },
        ...prev.slice(0, 11),
      ]);
      setBackendStatus('online');
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const executeComparison = async (selectedAlgs, tq = timeQuantum, lowerPri = lowerNumberIsHigherPriority) => {
    setCompareLoading(true);
    setError(null);
    try {
      const payload = {
        algorithms: selectedAlgs,
        processes: processes.map((p) => ({
          id: p.id,
          arrivalTime: Number(p.arrivalTime),
          burstTime: Number(p.burstTime),
          priority: Number(p.priority),
        })),
        timeQuantum: Number(tq),
        lowerNumberIsHigherPriority: Boolean(lowerPri),
      };
      const results = await runComparison(payload);
      setComparisonResults(results);
      setBackendStatus('online');
      return results;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setCompareLoading(false);
    }
  };

  const loadHistoryItem = (entry) => {
    if (entry?.result) {
      setCurrentResult(entry.result);
      setSelectedAlgorithm(entry.algorithm);
    }
  };

  const resetResults = () => {
    setCurrentResult(null);
    setComparisonResults([]);
    setError(null);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <SimulationContext.Provider
      value={{
        processes,
        addProcess,
        updateProcess,
        deleteProcess,
        clearProcesses,
        replaceProcesses,
        selectedAlgorithm,
        setSelectedAlgorithm,
        timeQuantum,
        setTimeQuantum,
        lowerNumberIsHigherPriority,
        setLowerNumberIsHigherPriority,
        algorithms,
        backendStatus,
        backendError,
        refreshBackend,
        currentResult,
        comparisonResults,
        history,
        loading,
        compareLoading,
        error,
        setError,
        executeSimulation,
        executeComparison,
        loadHistoryItem,
        resetResults,
        clearHistory,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulation must be used inside SimulationProvider');
  return ctx;
}
