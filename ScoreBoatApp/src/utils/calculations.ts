export const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}`;
};

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatPrice = (price: number) =>
  price === 0 ? 'Free' : `₹${price.toLocaleString('en-IN')}`;

export const getInitials = (name: string) =>
  name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const getInitialName = (name: string) => {
  return name.split(' ')[0];
};

export const formatTimer = (s: number) => {
  const m = Math.floor(s / 60);
  const se = s % 60;
  return `${m.toString().padStart(2, '0')}:${se.toString().padStart(2, '0')}`;
};

export const toTitleCase = (text: string = '') =>
  text.replace(/\b\w/g, char => char.toUpperCase());

export const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export const formatDiscount = (
  type: string,
  value: number,
  max?: number,
): string => {
  if (type === 'PERCENTAGE') {
    const base = `${value}% OFF`;
    return max ? `${base} (max ₹${max})` : base;
  }
  return `₹${value} OFF`;
};

export const getDaysLeft = (
  expiresAt: string,
): { label: string; urgent: boolean } => {
  const diff = new Date(expiresAt).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return { label: 'Expired', urgent: true };
  if (days === 0) return { label: 'Expires today', urgent: true };
  if (days === 1) return { label: '1 day left', urgent: true };
  if (days <= 5) return { label: `${days} days left`, urgent: true };
  return { label: `${days} days left`, urgent: false };
};
