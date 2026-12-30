import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export function ProcessModalForm({
  open,
  onClose,
  onSave,
  existingProcesses,
  editingProcess,
}) {
  const [id, setId] = useState('');
  const [arrivalTime, setArrivalTime] = useState('0');
  const [burstTime, setBurstTime] = useState('4');
  const [priority, setPriority] = useState('1');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFormError('');
    if (editingProcess) {
      setId(editingProcess.id);
      setArrivalTime(String(editingProcess.arrivalTime));
      setBurstTime(String(editingProcess.burstTime));
      setPriority(String(editingProcess.priority));
    } else {
      let nextNum = 1;
      const used = new Set(existingProcesses.map((p) => p.id.toUpperCase()));
      while (used.has(`P${nextNum}`)) nextNum += 1;
      setId(`P${nextNum}`);
      setArrivalTime(String(existingProcesses.length > 0 ? existingProcesses.length : 0));
      setBurstTime('4');
      setPriority('1');
    }
  }, [open, editingProcess, existingProcesses]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedId = id.trim();
    if (!trimmedId) {
      setFormError('Process ID cannot be empty.');
      return;
    }

    const isDuplicate = existingProcesses.some(
      (p) =>
        p.id.toLowerCase() === trimmedId.toLowerCase() &&
        (!editingProcess || editingProcess.id !== p.id)
    );
    if (isDuplicate) {
      setFormError(`Process ID "${trimmedId}" already exists.`);
      return;
    }

    if (!/^-?\d+$/.test(arrivalTime.trim())) {
      setFormError('Arrival Time must be a whole integer.');
      return;
    }
    const at = parseInt(arrivalTime.trim(), 10);
    if (at < 0) {
      setFormError('Arrival Time cannot be negative.');
      return;
    }

    if (!/^-?\d+$/.test(burstTime.trim())) {
      setFormError('Burst Time must be a whole integer.');
      return;
    }
    const bt = parseInt(burstTime.trim(), 10);
    if (bt <= 0) {
      setFormError('Burst Time must be greater than 0.');
      return;
    }

    if (!/^-?\d+$/.test(priority.trim())) {
      setFormError('Priority must be a valid whole integer.');
      return;
    }
    const pri = parseInt(priority.trim(), 10);

    onSave({
      id: trimmedId,
      arrivalTime: at,
      burstTime: bt,
      priority: pri,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="process-modal-title"
    >
      <div className="card w-full max-w-md overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="process-modal-title" className="text-base font-semibold text-slate-900 dark:text-white">
            {editingProcess ? `Edit Process ${editingProcess.id}` : 'Add New Process'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="rounded-lg bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="proc-id" className="label-text">Process ID</label>
            <input
              id="proc-id"
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="e.g. P1"
              className="input-field font-mono"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="proc-at" className="label-text">Arrival Time</label>
              <input
                id="proc-at"
                type="number"
                step="1"
                min="0"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                className="input-field tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="proc-bt" className="label-text">Burst Time</label>
              <input
                id="proc-bt"
                type="number"
                step="1"
                min="1"
                value={burstTime}
                onChange={(e) => setBurstTime(e.target.value)}
                className="input-field tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="proc-pri" className="label-text">Priority (integer)</label>
            <input
              id="proc-pri"
              type="number"
              step="1"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="input-field tabular-nums"
            />
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Used by Priority algorithms (default: smaller number = higher priority).
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingProcess ? 'Save Changes' : 'Add Process'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
