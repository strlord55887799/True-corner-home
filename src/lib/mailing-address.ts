export const DEFAULT_MAILING_ADDRESS = "True Corner Home, 8913 Broadway #1094, Merrillville, IN 46410";

export function mailingAddress(): string {
  return process.env.MAILING_ADDRESS?.trim() || DEFAULT_MAILING_ADDRESS;
}

export function marketingEmailFooter(unsubscribeUrl: string): string {
  return `${mailingAddress()}\nUnsubscribe: ${unsubscribeUrl}`;
}
