export interface ReleaseTicket {
  id: string;
  ticketId: string;
  title: string;

  // Ticket Information
  source: string;
  module: string;
  repository: string;
  releaseType: string;
  ticketLink: string;
  featureDescription?: string;
  background?: string;

  // Custodian Request
  priority?: string;
  requestTo?: string;
  requestVia?: string;

  // Digitech Review
  reviewDate?: string;
  reviewerDigitech?: string;
  reviewStatusDigitech?: string;
  feedbackDigitech?: string;

  // Release Information
  releaseDate: string;
  releaseTime: string;
  mrLink: string;
  version: string;
  developerPic: string;
  releasedBy: string;
  qaStatus: string;
  releaseStatus: string;
  impact: string;
  lastUpdated: string;
  remarks: string;
}