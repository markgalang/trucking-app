import type { Driver, Truck } from '@/types';

const truckGallery = ['/image1.jpg', '/image3.png'] as const;

function toDataUri(svg: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function escapeSvg(value: string) {
  return value
    .split('&')
    .join('&amp;')
    .split('<')
    .join('&lt;')
    .split('>')
    .join('&gt;')
    .split('"')
    .join('&quot;')
    .split("'")
    .join('&#39;');
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function getDriverProfileImage(driver: Pick<Driver, 'name' | 'status' | 'profileImage'>) {
  if (driver.profileImage) {
    return driver.profileImage;
  }

  const initials = escapeSvg(getInitials(driver.name));
  const tag = driver.status === 'active' ? 'Active' : driver.status === 'on-leave' ? 'On Leave' : 'Archived';

  return toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="driverBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f766e" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="36" fill="url(#driverBg)" />
      <circle cx="120" cy="88" r="42" fill="#f8fafc" opacity="0.18" />
      <circle cx="120" cy="86" r="34" fill="#e2e8f0" opacity="0.95" />
      <text x="120" y="100" text-anchor="middle" font-size="28" font-family="Arial, sans-serif" font-weight="700" fill="#0f172a">${initials}</text>
      <rect x="36" y="152" width="168" height="26" rx="13" fill="#f97316" opacity="0.92" />
      <text x="120" y="169" text-anchor="middle" font-size="12" font-family="Arial, sans-serif" font-weight="700" fill="#ffffff">${escapeSvg(tag)}</text>
      <text x="120" y="208" text-anchor="middle" font-size="34" font-family="Arial, sans-serif" font-weight="700" fill="#f8fafc">${initials}</text>
    </svg>
  `);
}

export function getTruckProfileImage(truck: Pick<Truck, 'id' | 'plate' | 'make' | 'model' | 'status' | 'profileImage'>) {
  if (truck.profileImage) {
    return truck.profileImage;
  }

  const imageIndex = truck.id
    .split('')
    .reduce((total, character) => total + character.charCodeAt(0), 0) % truckGallery.length;

  return truckGallery[imageIndex];
}
