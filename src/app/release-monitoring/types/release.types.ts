// ==========================================
// API REQUEST
// ==========================================

export interface ReleaseTicketPayload {
  ticket_code: string;
  title: string;
  source_id: number;
  sprint_id: number | null;
  module_ids: number[];
  developer_ids: number[];
  ticket_link: string;
  feature_description: string;
  background: string;
}

export interface CustodianRequestPayload {
  priority_id: number | null;
  request_to_id: number | null;
  request_via_id: number | null;
}

export interface DigitechReviewPayload {
  id?: string;
  review_date: string | null;
  reviewer_id: number | null;
  review_status_id: number | null;
  feedback: string;
}

export interface ReleaseItemPayload {
  release_date: string;
  release_time: string;
  release_type_ids: number[];
  released_by_id: number;
  qa_status_id: number | null;
  release_status_id: number;
  impact: string;
  remarks: string;
}

export interface ReleaseRepositoryPayload {
  repository_id: number;
  tags: string[];
  merge_requests: string[];
  release_status_id: number | null;
  remarks: string;
}

export interface ReleasePayload {
  ticket: ReleaseTicketPayload;
  custodian_request: CustodianRequestPayload | null;
  digitech_reviews: DigitechReviewPayload[];
  release_item: ReleaseItemPayload;
  repositories: ReleaseRepositoryPayload[];
}

export interface CreateReleasePayload {
  items: ReleasePayload[];
}

export type UpdateReleasePayload = ReleasePayload;

// ==========================================
// API RESPONSE
// ==========================================

export interface ReleaseTicketApi
  extends ReleaseTicketPayload {
  id: string;
  created_at?: string;
  updated_at?: string;
}

export interface DigitechReviewApi
  extends DigitechReviewPayload {
  id: string;
  ticket_id: string;
  created_at?: string;
  updated_at?: string;
}

export type DigitechReviewResponse =
  DigitechReviewApi;

export type DigitechReviewApiItem =
  DigitechReviewApi;

export interface ReleaseRepositoryApi
  extends ReleaseRepositoryPayload {
  id: string;
  release_item_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ReleaseApiCustodian
  extends CustodianRequestPayload {
  id: string;
  ticket_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface ReleaseApiItem
  extends ReleaseItemPayload {
  id: string;
  ticket_id: string;

  ticket: ReleaseTicketApi;

  custodian_request: ReleaseApiCustodian | null;

  digitech_reviews: DigitechReviewApi[];

  repositories: ReleaseRepositoryApi[];

  created_by_id: string;
  created_at: string;
  updated_at: string;
}

// ==========================================
// PAGINATION & FILTER
// ==========================================

export type ReleasePageSize = 25 | 50 | 75 | 100;

export interface ReleaseListParams {
  page: number;
  limit: ReleasePageSize;
  search?: string;
  source_id?: number;
  sprint_id?: number;
  release_status_id?: number;
  developer_id?: number;
  start_date?: string;
  end_date?: string;
}

export interface ReleasePagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// ==========================================
// API RESPONSE WRAPPER
// ==========================================

export interface ReleaseListResponse {
  success: boolean;
  message: string;

  data: {
    items: ReleaseApiItem[];
    pagination: ReleasePagination;
  };
}

export interface ReleaseDetailResponse {
  success: boolean;
  message: string;
  data: ReleaseApiItem;
}

export interface ReleaseCreateResponse {
  success: boolean;
  message: string;

  data: {
    total_created: number;
    items: ReleaseApiItem[];
  };
}

export type CreateReleaseResponse =
  ReleaseCreateResponse;

export type UpdateReleaseResponse =
  ReleaseDetailResponse;

// ==========================================
// MASTER DATA
// ==========================================

export interface ReleaseMasterOption {
  id: number;
  label: string;
}

// ==========================================
// REPOSITORY DRAFT
// ==========================================

export interface ReleaseRepositoryDraft {
  repositoryId: number;
  tags: string;
  mergeRequests: string;
  releaseStatus: string;
  remarks: string;
}

// ==========================================
// DIGITECH REVIEW DRAFT
// ==========================================

export interface ReleaseReviewDraft {
  // UUID review existing
  id?: string;

  // Untuk React key, tidak dikirim ke backend
  clientId: string;

  reviewDate: string;
  reviewerId: number | null;
  reviewStatusId: number | null;
  feedback: string;
  createdAt?: string;
}

export type DigitechReviewDraft =
  ReleaseReviewDraft;

// ==========================================
// FRONTEND MODEL
// ==========================================

export interface ReleaseTicket {
  id: string;
  apiId?: string;

  // Ticket Information
  ticketId: string;
  title: string;
  source: string;
  sprint: string;
  module: string;
  repository: string;
  releaseType: string;
  ticketLink: string;
  featureDescription: string;
  background: string;

  // Custodian Request
  priority: string;
  requestTo: string;
  requestVia: string;

  // Latest Digitech Review Summary
  reviewDate: string;
  reviewerDigitech: string;
  reviewStatusDigitech: string;
  feedbackDigitech: string;

  // Multiple Digitech Reviews
  digitechReviews?: ReleaseReviewDraft[];

  // Release Information
  releaseDate: string;
  releaseTime: string;
  developerPic: string;
  releasedBy: string;
  qaStatus: string;
  releaseStatus: string;

  mrLink: string;
  version: string;
  impact: string;
  remarks: string;

  repositories: ReleaseRepositoryDraft[];

  lastUpdated: string;
}

// ==========================================
// STRING INPUT FIELDS
// ==========================================

export type ReleaseTextField = Exclude<
  keyof ReleaseTicket,
  "repositories" | "apiId" | "digitechReviews"
>;