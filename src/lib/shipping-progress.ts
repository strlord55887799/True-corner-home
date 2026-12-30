import { money } from "./money";

export function freeShippingProgress(subtotal: number, freeShippingOver: number) {
  const safeSubtotal = Number.isFinite(subtotal) ? Math.max(0, subtotal) : 0;
  const threshold = Number.isFinite(freeShippingOver) ? freeShippingOver : 0;
  const gap = Math.max(0, Math.round((threshold - safeSubtotal) * 100) / 100);
  const reached = safeSubtotal > 0 && safeSubtotal >= threshold;
  const progress = threshold <= 0 ? 100 : Math.min(100, Math.round((safeSubtotal / threshold) * 100));
  return {
    gap,
    reached,
    progress,
    label: reached ? "You've got free shipping." : `You're ${money(gap)} away from free shipping`,
  };
}
