export const RETURN_DISCOUNT_PERCENT = 5

/** Both rides less the return discount, rounded down to a €5 step so a return never saves less than advertised. */
export function roundTripTotal(outbound: number, back = outbound) {
  return Math.floor(((outbound + back) * (100 - RETURN_DISCOUNT_PERCENT)) / 500) * 5
}
