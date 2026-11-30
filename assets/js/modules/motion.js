// Exponential settling keeps the same response time across refresh rates.
export function follow(current, target, elapsed, precision) {
  if (current == null || Math.abs(target - current) <= precision) return target;
  return current + (target - current) * -Math.expm1(-Math.min(elapsed, 50) / 85);
}
