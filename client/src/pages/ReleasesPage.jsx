import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Eye, PlusCircle, Trash2 } from 'lucide-react';
import { DELETE_RELEASE, GET_RELEASES } from '../graphql/operations.js';
import { StatusBadge, formatDueDate } from '../components/StatusBadge.jsx';
import { CreateReleaseModal } from '../components/CreateReleaseModal.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';

export function ReleasesPage({ onSelectRelease }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, loading, error, refetch } = useQuery(GET_RELEASES, {
    fetchPolicy: 'cache-and-network'
  });

  const [deleteRelease, { loading: deleting }] = useMutation(DELETE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    awaitRefetchQueries: true
  });

  const releases = data?.releases ?? [];

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteRelease({ variables: { id: deleteTarget.id } });
      setDeleteTarget(null);
    } catch {
      // Keep dialog open if deletion fails
    }
  }

  return (
    <>
      <div className="rounded-md border border-slate-300 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/90 px-4 py-3 sm:px-6">
          <span className="text-sm font-medium text-[#6366F1]">
            All releases
          </span>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#5B4FE9] px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition hover:bg-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#5B4FE9]/40"
          >
            <span>New release</span>
            <PlusCircle className="h-4 w-4" />
          </button>
        </div>

        {loading && releases.length === 0 ? (
          <div className="space-y-3 p-6" aria-busy="true">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-11 w-full animate-pulse rounded bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="flex flex-col items-start justify-between gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center">
              <p className="text-sm text-rose-700">
                Unable to load releases: {error.message}
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                Retry
              </button>
            </div>
          </div>
        ) : releases.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-medium text-slate-800">
              No releases yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first release to start tracking the 8-step checklist.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#5B4FE9] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
            >
              <span>New release</span>
              <PlusCircle className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-white text-slate-800">
                    <th className="px-6 py-3 font-semibold">Release</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Checklist</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {releases.map((release) => (
                    <tr
                      key={release.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-3.5 font-medium text-slate-900">
                        <button
                          type="button"
                          onClick={() => onSelectRelease(release.id)}
                          className="text-left hover:text-[#5B4FE9] hover:underline"
                        >
                          {release.name}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {formatDueDate(release.dueDate)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={release.status} />
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-[#5B4FE9] transition-all"
                              style={{
                                width: `${
                                  (release.completedCount / release.totalSteps) *
                                  100
                                }%`
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-600">
                            {release.completedCount}/{release.totalSteps}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-5">
                          <button
                            type="button"
                            onClick={() => onSelectRelease(release.id)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-[#5B4FE9]"
                          >
                            <span>View</span>
                            <Eye className="h-4 w-4 text-slate-500" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(release)}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-rose-600"
                          >
                            <span>Delete</span>
                            <Trash2 className="h-4 w-4 text-slate-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & tablet cards */}
            <div className="divide-y divide-slate-200 md:hidden">
              {releases.map((release) => (
                <div key={release.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectRelease(release.id)}
                        className="text-left text-base font-semibold text-slate-900 hover:text-[#5B4FE9]"
                      >
                        {release.name}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDueDate(release.dueDate)}
                      </p>
                    </div>
                    <StatusBadge status={release.status} />
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#5B4FE9] transition-all"
                        style={{
                          width: `${
                            (release.completedCount / release.totalSteps) * 100
                          }%`
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {release.completedCount}/{release.totalSteps} steps
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectRelease(release.id)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(release)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <CreateReleaseModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(created) => onSelectRelease(created.id)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete release"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
