
import { motion } from 'framer-motion';

const TermsOfService = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto py-12 px-6"
    >
      <div className="bg-white rounded-3xl p-10 md:p-12 shadow-soft border border-gray-100">
        <h1 className="text-3xl font-display font-bold text-navy mb-6">Terms of Service</h1>
        
        <div className="prose prose-slate prose-headings:font-display prose-headings:text-navy prose-p:text-gray-600 prose-a:text-blue-500 max-w-none">
          <p className="font-semibold text-sm text-gray-400 mb-8">Last updated: August 2026</p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="mb-4">
            By accessing and using Tessela ("the Service"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the Service.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Description of Service</h2>
          <p className="mb-4">
            Tessela is a SaaS project management tool designed to help teams collaborate, organize tasks, and manage workflows. We reserve the right to modify, suspend, or discontinue the Service at any time, with or without notice.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">3. User Conduct</h2>
          <p className="mb-4">
            You agree not to use the Service for any unlawful purpose or in any way that violates these Terms. You are solely responsible for all content you upload, post, or transmit via the Service.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Intellectual Property</h2>
          <p className="mb-4">
            All content and materials available on Tessela, including but not limited to text, graphics, website name, code, images, and logos are the intellectual property of Tessela and are protected by applicable copyright and trademark law.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Limitation of Liability</h2>
          <p className="mb-4">
            In no event shall Tessela or its affiliates be liable for any indirect, incidental, special, consequential, or punitive damages arising out of or related to your use of the Service.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">6. Changes to Terms</h2>
          <p className="mb-4">
            We reserve the right to update these Terms at any time. We will notify you of any changes by posting the new Terms on this page. Your continued use of the Service after such modifications constitutes your acknowledgment of the modified Terms.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default TermsOfService;
