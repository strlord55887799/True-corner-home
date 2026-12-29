export function mailingAddress(): string {
  return process.env.MAILING_ADDRESS?.trim() ?? "";
}

export function marketingEmailFooter(unsubscribeUrl: string): string {
  const address = mailingAddress();
  const unsubscribe = `Unsubscribe: ${unsubscribeUrl}`;
  return address ? `${address}\n${unsubscribe}` : unsubscribe;
}
