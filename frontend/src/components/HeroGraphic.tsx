import { motion } from 'framer-motion';

export default function HeroGraphic() {
  return (
    <div className="w-full max-w-2xl mx-auto drop-shadow-[0_20px_50px_rgba(8,112,184,0.07)]">
      <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
        <defs>
          <filter id="card-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="15" stdDeviation="20" floodColor="#0F172A" floodOpacity="0.08" />
          </filter>
          <linearGradient id="card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>

        {/* Abstract Background Grid */}
        <path d="M0 50 H400 M0 100 H400 M0 150 H400 M0 200 H400 M0 250 H400" stroke="#F1F5F9" strokeWidth="2" strokeDasharray="4 4" />

        {/* Background Card (Fades in and drops down slightly) */}
        <motion.g
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <g transform="translate(180, 20) rotate(6)">
            <rect width="160" height="100" rx="16" fill="url(#card-grad)" filter="url(#card-shadow)" />
            <rect x="20" y="20" width="80" height="8" rx="4" fill="#E2E8F0" />
            <rect x="20" y="40" width="120" height="6" rx="3" fill="#F1F5F9" />
            <rect x="20" y="55" width="90" height="6" rx="3" fill="#F1F5F9" />
            <line x1="20" y1="24" x2="100" y2="24" stroke="#0F172A" strokeWidth="2" strokeOpacity="0.3" />
          </g>
        </motion.g>

        {/* Foreground Main Card (Slides in from bottom-left over the background card) */}
        <motion.g
          initial={{ opacity: 0, x: -40, y: 40 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
        >
          <g transform="translate(60, 100) rotate(-4)">
            <rect width="200" height="130" rx="16" fill="url(#card-grad)" filter="url(#card-shadow)" />
            <rect x="24" y="24" width="40" height="12" rx="6" fill="#DBEAFE" />
            <rect x="24" y="50" width="120" height="10" rx="5" fill="#0F172A" />
            <rect x="24" y="75" width="150" height="6" rx="3" fill="#E2E8F0" />
            <rect x="24" y="90" width="110" height="6" rx="3" fill="#E2E8F0" />
            <circle cx="164" cy="93" r="12" fill="#3B82F6" />
          </g>
        </motion.g>
      </svg>
    </div>
  );
}