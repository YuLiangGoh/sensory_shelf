import { useState, type FormEvent } from 'react';
import { Lock, X, Loader2, ShieldCheck } from 'lucide-react';
import { getDemoPasscodeHint } from '../../services/shelfApi';

interface EditModeModalProps {
  isOpen: boolean;
  isLive: boolean;
  defaultName: string;
  onClose: () => void;
  onUnlock: (passcode: string, editorName: string) => Promise<boolean>;
}

export function EditModeModal({
  isOpen,
  isLive,
  defaultName,
  onClose,
  onUnlock,
}: EditModeModalProps) {
  const [passcode, setPasscode] = useState('');
  const [editorName, setEditorName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!passcode.trim()) {
      setError('Please enter the R&D passcode.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onUnlock(passcode.trim(), editorName.trim());
      if (ok) {
        setPasscode('');
        onClose();
      } else {
        setError('Incorrect passcode. Please try again.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-amber-900/12 bg-[#fffcf7] p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-stone-800">
                Unlock R&amp;D Edit Mode
              </h2>
              <p className="text-xs text-stone-500">
                Add, edit, move samples, and upload photos
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1 text-stone-400 hover:bg-amber-100/70 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Your Name (for edit log)
            </label>
            <input
              type="text"
              value={editorName}
              onChange={(e) => setEditorName(e.target.value)}
              placeholder="e.g. Mei, Zach, Aina"
              className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Team Passcode
            </label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter R&D passcode"
              autoFocus
              className="w-full rounded-xl border border-amber-900/15 bg-white px-3.5 py-2.5 font-mono-tech text-sm text-stone-800 placeholder-stone-400 outline-none focus:border-amber-500"
            />
          </div>

          {!isLive && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-600/20 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Local Demo Mode active. Default passcode is{' '}
                <code className="rounded bg-amber-200/70 px-1.5 py-0.5 font-mono-tech font-bold text-amber-900">
                  {getDemoPasscodeHint()}
                </code>
                .
              </span>
            </div>
          )}

          {error && (
            <p className="rounded-xl border border-red-600/25 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-amber-900/15 px-4 py-2 text-sm font-medium text-stone-600 hover:bg-amber-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
