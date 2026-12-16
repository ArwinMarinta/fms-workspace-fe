import { RELEASE_MASTER_DATA } from "../constants/release.constants";

import type {
  ReleaseApiItem,
  ReleaseTicket,
  ReleasePayload,
  ReleaseRepositoryDraft,
  ReleaseRepositoryPayload,
  CustodianRequestPayload,
  DigitechReviewPayload,
  ReleaseReviewDraft,
} from "../types/release.types";

// ==========================================
// MASTER DATA HELPERS
// ==========================================

export function getMasterLabel(
  category: string,
  id?: number | null,
): string {
  if (id == null) return "";

  const options =
    RELEASE_MASTER_DATA[category] ?? [];

  return (
    options.find((option) => option.id === id)
      ?.label ?? `ID:${id}`
  );
}

export function getMasterId(
  category: string,
  label?: string,
): number {
  if (!label?.trim()) return 0;

  const value = label.trim();

  const options =
    RELEASE_MASTER_DATA[category] ?? [];

  const selected = options.find(
    (option) =>
      option.label.toLowerCase() ===
      value.toLowerCase(),
  );

  if (selected) {
    return selected.id;
  }

  const fallback = value.match(/^ID:(\d+)$/i);

  if (fallback) {
    return Number(fallback[1]);
  }

  return 0;
}

// ==========================================
// STRING HELPERS
// ==========================================

export function splitSelections(
  value?: string,
): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

export function splitLines(
  value?: string,
): string[] {
  return [
    ...new Set(
      (value ?? "")
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ];
}

// ==========================================
// MULTIPLE MASTER DATA HELPERS
// ==========================================

export function getLabels(
  category: string,
  ids?: number[] | null,
): string {
  return (ids ?? [])
    .map((id) => getMasterLabel(category, id))
    .filter(Boolean)
    .join(", ");
}

export function getIds(
  category: string,
  value?: string,
): number[] {
  return [
    ...new Set(
      splitSelections(value).map((label) => {
        const id = getMasterId(category, label);

        if (!id) {
          throw new Error(
            `Invalid ${category} selection: ${label}`,
          );
        }

        return id;
      }),
    ),
  ];
}

function requireMasterId(
  category: string,
  value: string,
  field: string,
): number {
  const id = getMasterId(category, value);

  if (!id) {
    throw new Error(
      `${field} is required or invalid.`,
    );
  }

  return id;
}

// ==========================================
// DATE & TIME HELPERS
// ==========================================

export function formatReleaseDate(
  value?: string | null,
): string {
  return value?.slice(0, 10) ?? "";
}

export function formatReleaseTime(
  value?: string | null,
): string {
  return value?.slice(0, 5) ?? "";
}

// ==========================================
// URL VALIDATION
// ==========================================

export function isValidUrl(
  value: string,
): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

// ==========================================
// SORT DIGITECH REVIEWS
// ==========================================

export function sortDigitechReviews(
  reviews: ReleaseReviewDraft[],
): ReleaseReviewDraft[] {
  return [...reviews].sort(
    (a, b) =>
      a.reviewDate.localeCompare(b.reviewDate) ||
      (a.createdAt ?? "").localeCompare(
        b.createdAt ?? "",
      ),
  );
}

// ==========================================
// LATEST DIGITECH REVIEW
// ==========================================

export function getLatestReviewFields(
  reviews: ReleaseReviewDraft[],
) {
  const sorted =
    sortDigitechReviews(reviews);

  const latest =
    sorted[sorted.length - 1];

  return {
    reviewDate:
      latest?.reviewDate ?? "",

    reviewerDigitech: getMasterLabel(
      "Digitech Reviewers",
      latest?.reviewerId,
    ),

    reviewStatusDigitech: getMasterLabel(
      "Digitech Review Statuses",
      latest?.reviewStatusId,
    ),

    feedbackDigitech:
      latest?.feedback ?? "",
  };
}

// ==========================================
// API RESPONSE -> FRONTEND MODEL
// ==========================================

export function mapRelease(
  data: ReleaseApiItem,
): ReleaseTicket {
  const ticket = data.ticket;

  // Release fields berada pada root response
  const release = data;

  const custodian = data.custodian_request;

  const digitechReviews: ReleaseReviewDraft[] =
    sortDigitechReviews(
      (data.digitech_reviews ?? []).map(
        (review) => ({
          id: review.id,

          clientId: review.id,

          reviewDate: formatReleaseDate(
            review.review_date,
          ),

          reviewerId:
            review.reviewer_id,

          reviewStatusId:
            review.review_status_id,

          feedback: review.feedback ?? "",

          createdAt: review.created_at,
        }),
      ),
    );

  const repositories: ReleaseRepositoryDraft[] =
    (data.repositories ?? []).map(
      (repository) => ({
        repositoryId:
          repository.repository_id,

        tags:
          (repository.tags ?? []).join("\n"),

        mergeRequests:
          (repository.merge_requests ?? [])
            .join("\n"),

        releaseStatus: getMasterLabel(
          "Release Statuses",
          repository.release_status_id,
        ),

        remarks: repository.remarks ?? "",
      }),
    );

  const repositoryNames = [
    ...new Set(
      repositories.map((repository) =>
        getMasterLabel(
          "Repositories",
          repository.repositoryId,
        ),
      ),
    ),
  ].join(", ");

  const allTags = [
    ...new Set(
      (data.repositories ?? []).flatMap(
        (repository) =>
          repository.tags ?? [],
      ),
    ),
  ];

  const allMergeRequests = [
    ...new Set(
      (data.repositories ?? []).flatMap(
        (repository) =>
          repository.merge_requests ?? [],
      ),
    ),
  ];

  return {
    // ID
    id: data.id,
    apiId: data.id,

    // Ticket Information
    ticketId: ticket.ticket_code ?? "",

    title: ticket.title ?? "",

    source: getMasterLabel(
      "Sources",
      ticket.source_id,
    ),

    sprint: getMasterLabel(
      "Sprints",
      ticket.sprint_id,
    ),

    module: getLabels(
      "Modules",
      ticket.module_ids,
    ),

    developerPic: getLabels(
      "Team Members",
      ticket.developer_ids,
    ),

    repository: repositoryNames,

    ticketLink:
      ticket.ticket_link ?? "",

    featureDescription:
      ticket.feature_description ?? "",

    background:
      ticket.background ?? "",

    // Custodian Request
    priority: getMasterLabel(
      "Priorities",
      custodian?.priority_id,
    ),

    requestTo: getMasterLabel(
      "Team Members",
      custodian?.request_to_id,
    ),

    requestVia: getMasterLabel(
      "Request Channels",
      custodian?.request_via_id,
    ),

    // Multiple Digitech Reviews
    digitechReviews,

    ...getLatestReviewFields(
      digitechReviews,
    ),

    // Release Information
    releaseDate: formatReleaseDate(
      release.release_date,
    ),

    releaseTime: formatReleaseTime(
      release.release_time,
    ),

    releaseType: getLabels(
      "Release Types",
      release.release_type_ids,
    ),

    releasedBy: getMasterLabel(
      "Team Members",
      release.released_by_id,
    ),

    qaStatus: getMasterLabel(
      "QA Statuses",
      release.qa_status_id,
    ),

    releaseStatus: getMasterLabel(
      "Release Statuses",
      release.release_status_id,
    ),

    impact: release.impact ?? "",

    remarks: release.remarks ?? "",

    // Repositories
    version: allTags.join(", "),

    mrLink: allMergeRequests.join("\n"),

    repositories,

    // Metadata
    lastUpdated: data.updated_at ?? "",
  };
}

// ==========================================
// MAP CUSTODIAN REQUEST
// ==========================================

function mapCustodianRequest(
  ticket: ReleaseTicket,
): CustodianRequestPayload | null {
  const hasCustodian =
    Boolean(ticket.priority.trim()) ||
    Boolean(ticket.requestTo.trim()) ||
    Boolean(ticket.requestVia.trim());

  if (!hasCustodian) {
    return null;
  }

  return {
    priority_id: requireMasterId(
      "Priorities",
      ticket.priority,
      "Priority",
    ),

    request_to_id: requireMasterId(
      "Team Members",
      ticket.requestTo,
      "Request To",
    ),

    request_via_id: requireMasterId(
      "Request Channels",
      ticket.requestVia,
      "Request Via",
    ),
  };
}

// ==========================================
// MAP MULTIPLE DIGITECH REVIEWS
// ==========================================

function mapDigitechReviews(
  ticket: ReleaseTicket,
): DigitechReviewPayload[] {
  const reviews =
    ticket.digitechReviews ?? [];

  return reviews.map(
    (review, index) => {
      if (
        !review.id &&
        (
          !review.reviewDate ||
          !review.reviewerId ||
          !review.reviewStatusId
        )
      ) {
        throw new Error(
          `Digitech Review ${index + 1}: tanggal, reviewer, dan status harus diisi.`,
        );
      }

      return {
        // Existing review harus membawa UUID
        ...(review.id
          ? { id: review.id }
          : {}),

        review_date:
          formatReleaseDate(
            review.reviewDate,
          ) || null,

        reviewer_id:
          review.reviewerId,

        review_status_id:
          review.reviewStatusId,

        feedback:
          review.feedback.trim(),
      };
    },
  );
}

// ==========================================
// MAP REPOSITORIES
// ==========================================

function mapRepositories(
  repositories: ReleaseRepositoryDraft[],
): ReleaseRepositoryPayload[] {
  const allRepositoryId = getMasterId(
    "Repositories",
    "ALL REPOSITORY",
  );

  const hasAllRepository =
    allRepositoryId > 0 &&
    repositories.some(
      (repository) =>
        Number(repository.repositoryId) ===
        allRepositoryId,
    );

  if (
    hasAllRepository &&
    repositories.length > 1
  ) {
    throw new Error(
      "ALL REPOSITORY cannot be combined with other repositories.",
    );
  }

  const repositoryIds = new Set<number>();

  return repositories.map(
    (repository, index) => {
      const repositoryId = Number(
        repository.repositoryId,
      );

      if (
        !Number.isInteger(repositoryId) ||
        repositoryId <= 0
      ) {
        throw new Error(
          `Repository ${index + 1} is invalid.`,
        );
      }

      if (
        repositoryIds.has(repositoryId)
      ) {
        throw new Error(
          "Duplicate repository is not allowed.",
        );
      }

      repositoryIds.add(repositoryId);

      const tags = splitLines(
        repository.tags,
      );

      const mergeRequests = splitLines(
        repository.mergeRequests,
      );

      const invalidUrl =
        mergeRequests.find(
          (url) => !isValidUrl(url),
        );

      if (invalidUrl) {
        throw new Error(
          `Invalid merge request URL: ${invalidUrl}`,
        );
      }

      return {
        repository_id: repositoryId,

        tags,

        merge_requests: mergeRequests,

        release_status_id: requireMasterId(
          "Release Statuses",
          repository.releaseStatus,
          "Repository Release Status",
        ),

        remarks:
          repository.remarks.trim(),
      };
    },
  );
}

// ==========================================
// FRONTEND MODEL -> API REQUEST
// ==========================================

export function mapReleasePayload(
  ticket: ReleaseTicket,
): ReleasePayload {
  const ticketCode =
    ticket.ticketId.trim();

  const title =
    ticket.title.trim();

  const ticketLink =
    ticket.ticketLink.trim();

  // Validation
  if (!ticketCode) {
    throw new Error(
      "Ticket ID is required.",
    );
  }

  if (!title) {
    throw new Error(
      "Ticket title is required.",
    );
  }

  if (!ticket.releaseDate) {
    throw new Error(
      "Release date is required.",
    );
  }

  if (!ticket.releaseTime) {
    throw new Error(
      "Release time is required.",
    );
  }

  if (
    ticketLink &&
    !isValidUrl(ticketLink)
  ) {
    throw new Error(
      "Ticket URL is invalid.",
    );
  }

  const moduleIds = getIds(
    "Modules",
    ticket.module,
  );

  const developerIds = getIds(
    "Team Members",
    ticket.developerPic,
  );

  const releaseTypeIds = getIds(
    "Release Types",
    ticket.releaseType,
  );

  if (!moduleIds.length) {
    throw new Error(
      "Select at least one module.",
    );
  }

  if (!developerIds.length) {
    throw new Error(
      "Select at least one Developer PIC.",
    );
  }

  if (!releaseTypeIds.length) {
    throw new Error(
      "Select at least one release type.",
    );
  }

  if (!(ticket.repositories ?? []).length) {
    throw new Error(
      "Select at least one repository.",
    );
  }

  return {
    // Ticket
    ticket: {
      ticket_code: ticketCode,

      title,

      source_id: requireMasterId(
        "Sources",
        ticket.source,
        "Source",
      ),

      sprint_id: requireMasterId(
        "Sprints",
        ticket.sprint,
        "Sprint",
      ),

      module_ids: moduleIds,

      developer_ids: developerIds,

      ticket_link: ticketLink,

      feature_description:
        ticket.featureDescription.trim(),

      background:
        ticket.background.trim(),
    },

    // Custodian Request
    custodian_request:
      mapCustodianRequest(ticket),

    // Digitech Reviews
    digitech_reviews:
      mapDigitechReviews(ticket),

    // Release Item
    release_item: {
      release_date: formatReleaseDate(
        ticket.releaseDate,
      ),

      release_time: formatReleaseTime(
        ticket.releaseTime,
      ),

      release_type_ids:
        releaseTypeIds,

      released_by_id: requireMasterId(
        "Team Members",
        ticket.releasedBy,
        "Released By",
      ),

      qa_status_id: requireMasterId(
        "QA Statuses",
        ticket.qaStatus,
        "QA Status",
      ),

      release_status_id: requireMasterId(
        "Release Statuses",
        ticket.releaseStatus,
        "Release Status",
      ),

      impact:
        ticket.impact.trim(),

      remarks:
        ticket.remarks.trim(),
    },

    // Repositories
    repositories: mapRepositories(
      ticket.repositories ?? [],
    ),
  };
}