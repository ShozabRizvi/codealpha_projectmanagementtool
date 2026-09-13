export default function TesselaLogo({ className = "w-10 h-10" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <filter id="logo-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0870B8" floodOpacity="0.15" />
        </filter>
      </defs>
      <rect x="4" y="8" width="32" height="10" rx="4" fill="#0F172A" filter="url(#logo-shadow)" />
      <rect x="15" y="14" width="10" height="20" rx="4" fill="#3B82F6" filter="url(#logo-shadow)" />
    </svg>
  );
}