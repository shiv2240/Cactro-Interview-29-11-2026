import { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { X } from 'lucide-react';
import { CREATE_RELEASE, GET_RELEASES } from '../graphql/operations.js';

function getDefaultDueDateLocal() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  now.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function CreateReleaseModal({ open, onClose, onCreated }) {
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState(getDefaultDueDateLocal);
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [validationError, setValidationError] = useState('');

  const [createRelease, { loading, error }] = useMutation(CREATE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    awaitRefetchQueries: true
  });

  useEffect(() => {
    if (open) {
      setName('');
      setDueDate(getDefaultDueDateLocal());
      setAdditionalInfo('');
      setValidationError('');
    }
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setValidationError('Release name is required.');
      return;
    }
    if (trimmedName.length > 255) {
      setValidationError('Release name must be 255 characters or fewer.');
      return;
    }
    if (!dueDate) {
      setValidationError('Due date and time are required.');
      return;
    }

    const parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      setValidationError('Please enter a valid due date and time.');
      return;
    }

    setValidationError('');

    try {
      const result = await createRelease({
        variables: {
          input: {
            name: trimmedName,
            dueDate: parsedDate.toISOString(),
            additionalInfo: additionalInfo.trim() ? additionalInfo : null
          }
        }
      });
      const created = result.data?.createRelease;
      onClose();
      if (created && onCreated) {
        onCreated(created);
      }
    } catch {
      // Handled by Apollo `error` state
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-release-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5 rounded-t-lg">
          <h2
            id="create-release-title"
            className="text-base font-semibold text-slate-900"
          >
            New release
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close modal"
            className="rounded p-1 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          {(validationError || error) && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {validationError || error.message}
            </div>
          )}

          <div>
            <label
              htmlFor="release-name"
              className="block text-sm font-medium text-slate-700"
            >
              Release name <span className="text-rose-600">*</span>
            </label>
            <input
              id="release-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Version 1.2.0"
              maxLength={255}
              required
              autoFocus
              className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            />
          </div>

          <div>
            <label
              htmlFor="release-due-date"
              className="block text-sm font-medium text-slate-700"
            >
              Due date &amp; time <span className="text-rose-600">*</span>
            </label>
            <input
              id="release-due-date"
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            />
          </div>

          <div>
            <label
              htmlFor="release-additional-info"
              className="block text-sm font-medium text-slate-700"
            >
              Additional remarks / tasks{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="release-additional-info"
              rows={4}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Please enter any other important notes for the release"
              className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="min-h-[40px] rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="min-h-[40px] rounded-md bg-[#5B4FE9] px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-[#4F46E5] disabled:opacity-60"
            >
              {loading ? 'Creating...' : 'Create release'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
