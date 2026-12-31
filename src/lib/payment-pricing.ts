// Stripe México estándar asumido para el flujo online:
// 3.6% + $3 MXN por transacción, más IVA sobre la comisión.
// Se mantiene centralizado para poder ajustarlo si cambia el proveedor o la tarifa.
export const ONLINE_PROCESSING = {
  percentRate: 0.036,
  fixedFeeMxn: 3,
  vatRate: 0.16,
  roundToMxn: 5,
} as const;

// Precio único: se publica ya con la comisión incluida, sin recargo al pagar.
export function calculateProtectedOnlineTotal(baseTotal: number) {
  if (!Number.isFinite(baseTotal) || baseTotal <= 0) return 0;

  const effectivePercent =
    ONLINE_PROCESSING.percentRate * (1 + ONLINE_PROCESSING.vatRate);
  const fixedWithVat =
    ONLINE_PROCESSING.fixedFeeMxn * (1 + ONLINE_PROCESSING.vatRate);

  const exactGross = (baseTotal + fixedWithVat) / (1 - effectivePercent);
  const step = ONLINE_PROCESSING.roundToMxn;

  return Math.ceil(exactGross / step) * step;
}
