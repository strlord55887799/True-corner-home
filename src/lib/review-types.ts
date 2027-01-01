export type PublicReview = {
  id: string;
  display_name: string;
  rating: number;
  title: string;
  body: string;
  created_at: string;
  verified_buyer: boolean;
  has_photo: boolean;
};
export type ReviewData = { count: number; average: number; reviews: PublicReview[]; unavailable?: boolean };

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
