export type InstitutionalBannerActionType =
  | "none"
  | "external_url"
  | "listener_registration_modal"
  | "sweepstake_page";

export interface PublicInstitutionalBanner {
  id: string;
  title: string;
  altText: string;
  imageUrl: string;
  actionType: InstitutionalBannerActionType;
  destinationUrl: string | null;
  openInNewTab: boolean;
  order: number;
  isPrimary?: boolean;
  sweepstakeId?: string | null;
  publicPath?: string | null;
  scrollToEntry?: boolean;
}

export interface PublicInstitutionalBannersResponse {
  version: number;
  items: PublicInstitutionalBanner[];
}
