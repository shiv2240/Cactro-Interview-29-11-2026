import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Check, ChevronRight, Trash2 } from 'lucide-react';
import {
  DELETE_RELEASE,
  GET_CHECKLIST_STEPS,
  GET_RELEASE,
  GET_RELEASES,
  SET_RELEASE_STEP_COMPLETION,
  UPDATE_RELEASE_ADDITIONAL_INFO
} from '../graphql/operations.js';
import { StatusBadge, formatDueDate } from '../components/StatusBadge.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';

export function ReleaseDetailPage({ releaseId, onBack }) {
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [actionError, setActionError] = useState('');

  const { data: stepsData } = useQuery(GET_CHECKLIST_STEPS);
  const {
    data: releaseData,
    loading,
    error,
    refetch
  } = useQuery(GET_RELEASE, {
    variables: { id: releaseId },
    fetchPolicy: 'cache-and-network'
  });

  const release = releaseData?.release;
  const checklistSteps = stepsData?.checklistSteps ?? [];

  useEffect(() => {
    if (release) {
      setAdditionalInfo(release.additionalInfo ?? '');
    }
  }, [release?.id, release?.additionalInfo]);

  const [setStepCompletion] = useMutation(SET_RELEASE_STEP_COMPLETION);
  const [updateAdditionalInfo, { loading: savingInfo }] = useMutation(
    UPDATE_RELEASE_ADDITIONAL_INFO
  );
  const [deleteRelease, { loading: deleting }] = useMutation(DELETE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    awaitRefetchQueries: true
  });

  async function handleToggleStep(stepId, currentlyCompleted) {
    if (!release) return;
    setActionError('');
    const nextCompleted = !currentlyCompleted;
    const currentSet = new Set(release.completedSteps);
    if (nextCompleted) {
      currentSet.add(stepId);
    } else {
      currentSet.delete(stepId);
    }
    const optimisticSteps = checklistSteps
      .map((s) => s.id)
      .filter((id) => currentSet.has(id));
    const optimisticStatus =
      optimisticSteps.length === 0
        ? 'PLANNED'
        : optimisticSteps.length >= checklistSteps.length
          ? 'DONE'
          : 'ONGOING';

    try {
      await setStepCompletion({
        variables: {
          releaseId: release.id,
          stepId,
          completed: nextCompleted
        },
        optimisticResponse: {
          setReleaseStepCompletion: {
            ...release,
            completedSteps: optimisticSteps,
            completedCount: optimisticSteps.length,
            status: optimisticStatus
          }
        }
      });
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleSaveInfo(e) {
    e.preventDefault();
    if (!release) return;
    setActionError('');
    setSavedNotice(false);
    try {
      await updateAdditionalInfo({
        variables: {
          id: release.id,
          additionalInfo: additionalInfo.trim() ? additionalInfo : null
        }
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleConfirmDelete() {
    if (!release) return;
    try {
      await deleteRelease({ variables: { id: release.id } });
      setDeleteOpen(false);
      onBack();
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (loading && !release) {
    return (
      <div className="rounded-md border border-slate-300 bg-white p-6 shadow-xs">
        <div className="space-y-4 animate-pulse">
          <div className="h-6 w-1/3 rounded bg-slate-100" />
          <div className="h-10 w-full rounded bg-slate-100" />
          <div className="h-48 w-full rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-slate-300 bg-white p-6 shadow-xs">
        <div className="rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Failed to load release: {error.message}
        </div>
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-md border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to releases
          </button>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-md bg-[#5B4FE9] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!release) {
    return (
      <div className="rounded-md border border-slate-300 bg-white p-8 text-center shadow-xs">
        <p className="text-base font-medium text-slate-900">Release not found</p>
        <p className="mt-1 text-sm text-slate-500">
          It may have been deleted or the URL is invalid.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 rounded-md bg-[#5B4FE9] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
        >
          Back to all releases
        </button>
      </div>
    );
  }

  const completedSet = new Set(release.completedSteps);

  return (
    <>
      <div className="rounded-md border border-slate-300 bg-white shadow-xs overflow-hidden">
        {/* Card top header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-sm"
          >
            <button
              type="button"
              onClick={onBack}
              className="shrink-0 font-medium text-[#5B4FE9] hover:underline"
            >
              All releases
            </button>
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            <span className="truncate font-medium text-slate-500">
              {release.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#5B4FE9] px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
          >
            <span>Delete</span>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          {actionError && (
            <div
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {actionError}
            </div>
          )}

          {/* Metadata header matching mockup */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-5">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Release
              </span>
              <div className="mt-1 rounded-md border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm font-medium text-slate-900">
                {release.name}
              </div>
            </div>

            <div className="sm:col-span-4">
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Date
              </span>
              <div className="mt-1 rounded-md border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm text-slate-800">
                {formatDueDate(release.dueDate)}
              </div>
            </div>

            <div className="sm:col-span-3 flex items-center justify-between sm:flex-col sm:items-end sm:justify-end gap-1.5">
              <StatusBadge status={release.status} />
              <span
                aria-live="polite"
                className="text-xs font-medium text-slate-500"
              >
                {release.completedCount} of {release.totalSteps} completed
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#5B4FE9] transition-all duration-200"
              style={{
                width: `${
                  (release.completedCount / release.totalSteps) * 100
                }%`
              }}
            />
          </div>

          {/* Checklist */}
          <div>
            <h2 className="sr-only">Release checklist steps</h2>
            <ul className="space-y-1.5">
              {checklistSteps.map((step) => {
                const isChecked = completedSet.has(step.id);
                return (
                  <li key={step.id}>
                    <label
                      htmlFor={`step-${step.id}`}
                      className="flex min-h-[40px] cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 transition hover:bg-slate-50"
                    >
                      <input
                        id={`step-${step.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleStep(step.id, isChecked)}
                        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#5B4FE9]"
                      />
                      <span
                        className={`text-sm select-none ${
                          isChecked
                            ? 'text-slate-500 line-through'
                            : 'text-slate-800'
                        }`}
                      >
                        {step.title}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Additional remarks / tasks */}
          <form onSubmit={handleSaveInfo} className="space-y-3 pt-1">
            <div>
              <label
                htmlFor="additional-remarks"
                className="block text-sm font-semibold text-slate-700"
              >
                Additional remarks / tasks
              </label>
              <textarea
                id="additional-remarks"
                rows={5}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Please enter any other important notes for the release"
                className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5B4FE9] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/20"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              {savedNotice && (
                <span
                  aria-live="polite"
                  className="text-xs font-medium text-emerald-700"
                >
                  Saved changes
                </span>
              )}
              <button
                type="submit"
                disabled={savingInfo}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#5B4FE9] px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#4F46E5] disabled:opacity-60"
              >
                <span>{savingInfo ? 'Saving...' : 'Save'}</span>
                <Check className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete release"
        message={`Are you sure you want to delete "${release.name}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}
