"use client";

import {
  GitBranch,
  Plus,
  Trash2,
} from "lucide-react";

import {
  RELEASE_MASTER_DATA,
  releaseMasterOptions,
} from "../constants/release.constants";

import type {
  ReleaseRepositoryDraft,
} from "../types/release.types";

interface ReleaseRepositoryFieldsProps {
  repositories: ReleaseRepositoryDraft[];

  onChange: (
    repositories: ReleaseRepositoryDraft[],
  ) => void;
}

export default function ReleaseRepositoryFields({
  repositories,
  onChange,
}: ReleaseRepositoryFieldsProps) {
  const repositoryOptions =
    RELEASE_MASTER_DATA["Repositories"];

  const handleAdd = () => {
    const available =
      repositoryOptions.find(
        (option) =>
          !repositories.some(
            (item) =>
              item.repositoryId === option.id,
          ),
      );

    if (!available) return;

    onChange([
      ...repositories,
      {
        repositoryId: available.id,
        tags: "",
        mergeRequests: "",
        releaseStatus: "DONE",
        remarks: "",
      },
    ]);
  };

  const handleRemove = (index: number) => {
    onChange(
      repositories.filter(
        (_, currentIndex) =>
          currentIndex !== index,
      ),
    );
  };

  const handleUpdate = <
    K extends keyof ReleaseRepositoryDraft,
  >(
    index: number,
    field: K,
    value: ReleaseRepositoryDraft[K],
  ) => {
    onChange(
      repositories.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item,
      ),
    );
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#C7091C] focus:ring-2 focus:ring-red-100";

  const hasAvailableRepository =
    repositoryOptions.some(
      (option) =>
        !repositories.some(
          (item) =>
            item.repositoryId === option.id,
        ),
    );

  return (
    <div className="space-y-4 sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Deployment Repositories
        </h3>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!hasAvailableRepository}
          className="flex items-center gap-2 rounded-lg bg-[#C7091C] px-3 py-2 text-xs font-medium text-white hover:bg-[#900B12] disabled:opacity-50"
        >
          <Plus size={15} />
          Add Repository
        </button>
      </div>

      {!repositories.length && (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
          No repository selected.
        </div>
      )}

      {repositories.map((repository, index) => {
        const selectedOption =
          repositoryOptions.find(
            (option) =>
              option.id ===
              repository.repositoryId,
          );

        const options = selectedOption
          ? repositoryOptions
          : [
            ...repositoryOptions,
            {
              id: repository.repositoryId,
              label: `ID:${repository.repositoryId}`,
            },
          ];

        const statuses = [
          ...new Set([
            ...releaseMasterOptions[
            "Release Statuses"
            ],
            repository.releaseStatus,
          ]),
        ];

        return (
          <div
            key={repository.repositoryId}
            className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/40 p-4"
          >
            {/* HEADER */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <GitBranch
                  size={17}
                  className="text-[#C7091C]"
                />

                Repository {index + 1}
              </div>

              <button
                type="button"
                onClick={() =>
                  handleRemove(index)
                }
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                aria-label="Remove repository"
              >
                <Trash2 size={16} />
              </button>
            </div>

            {/* REPOSITORY & STATUS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label>
                <span className="text-sm font-medium text-slate-700">
                  Repository
                </span>

                <select
                  value={
                    repository.repositoryId
                  }
                  onChange={(event) =>
                    handleUpdate(
                      index,
                      "repositoryId",
                      Number(
                        event.target.value,
                      ),
                    )
                  }
                  className={inputClass}
                >
                  {options.map((option) => (
                    <option
                      key={option.id}
                      value={option.id}
                      disabled={repositories.some(
                        (item, i) =>
                          i !== index &&
                          item.repositoryId ===
                          option.id,
                      )}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-sm font-medium text-slate-700">
                  Release Status
                </span>

                <select
                  value={
                    repository.releaseStatus
                  }
                  onChange={(event) =>
                    handleUpdate(
                      index,
                      "releaseStatus",
                      event.target.value,
                    )
                  }
                  className={inputClass}
                >
                  {statuses
                    .filter(Boolean)
                    .map((status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {status}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            {/* TAGS */}
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Version / Tags
              </span>

              <textarea
                rows={3}
                value={repository.tags}
                onChange={(event) =>
                  handleUpdate(
                    index,
                    "tags",
                    event.target.value,
                  )
                }
                placeholder={"v2.15.0\nv2.15.1"}
                className={`${inputClass} font-mono`}
              />

              <p className="mt-1 text-xs text-slate-400">
                Satu tag per baris.
              </p>
            </label>

            {/* MERGE REQUEST */}
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Merge Request Links
              </span>

              <textarea
                rows={3}
                value={
                  repository.mergeRequests
                }
                onChange={(event) =>
                  handleUpdate(
                    index,
                    "mergeRequests",
                    event.target.value,
                  )
                }
                placeholder="https://gitlab.example.com/..."
                className={inputClass}
              />

              <p className="mt-1 text-xs text-slate-400">
                Satu URL merge request per baris.
              </p>
            </label>

            {/* REMARKS */}
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Deployment Remarks
              </span>

              <textarea
                rows={2}
                value={repository.remarks}
                onChange={(event) =>
                  handleUpdate(
                    index,
                    "remarks",
                    event.target.value,
                  )
                }
                placeholder="Deployment notes..."
                className={inputClass}
              />
            </label>
          </div>
        );
      })}
    </div>
  );
}