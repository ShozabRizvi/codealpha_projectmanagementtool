import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="w-full py-6 border-t border-slate-200 text-slate-400 text-sm flex flex-col md:flex-row gap-4 justify-between items-center px-8 mt-auto">
    <div className="flex flex-wrap justify-center md:justify-start gap-4">
      <Link to="/privacy" className="hover:text-slate-600 transition-colors">Privacy Policy</Link>
      <Link to="/terms" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
      <Link to="/guide" className="hover:text-slate-900 transition-colors">How to Use</Link>
    </div>
    <div>
      <a 
        href="https://www.linkedin.com/in/shozab-rizvi" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="text-slate-400 hover:text-[#0A66C2] transition-colors inline-block"
        aria-label="LinkedIn Profile"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      </a>
    </div>
  </footer>
);

export default Footer;
