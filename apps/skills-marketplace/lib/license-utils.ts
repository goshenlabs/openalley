export function shouldTrustCachedLicense(input: { checkedAt: Date; maxAgeMinutes?: number }) {
  const maxAge = (input.maxAgeMinutes ?? 5) * 60 * 1000;
  return Date.now() - input.checkedAt.getTime() <= maxAge;
}
