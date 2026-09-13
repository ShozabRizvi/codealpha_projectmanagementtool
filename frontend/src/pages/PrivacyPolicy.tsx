
import { motion } from 'framer-motion';

const PrivacyPolicy = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="max-w-3xl mx-auto py-12 px-6"
    >
      <div className="bg-white rounded-3xl p-10 md:p-12 shadow-soft border border-gray-100">
        <h1 className="text-3xl font-display font-bold text-navy mb-6">Privacy Policy</h1>
        
        <div className="prose prose-slate prose-headings:font-display prose-headings:text-navy prose-p:text-gray-600 prose-a:text-blue-500 max-w-none">
          <p className="font-semibold text-sm text-gray-400 mb-8">Last updated: August 2026</p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">1. Information We Collect</h2>
          <p className="mb-4">
            At Tessela, we collect information you provide directly to us, such as when you create or modify your account, request on-demand services, contact customer support, or otherwise communicate with us. This information may include: name, email, phone number, postal address, profile picture, and other information you choose to provide.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">2. Use of Information</h2>
          <p className="mb-4">
            We may use the information we collect about you to:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-600">
            <li>Provide, maintain, and improve our Services.</li>
            <li>Perform internal operations, including troubleshooting, data analysis, testing, and research.</li>
            <li>Send you communications we think will be of interest to you.</li>
            <li>Personalize and improve the Services.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">3. Sharing of Information</h2>
          <p className="mb-4">
            We do not share your personal information with third parties without your consent, other than with the following:
          </p>
          <ul className="list-disc pl-6 mb-4 space-y-2 text-gray-600">
            <li>Service providers who need access to such information to carry out work on our behalf.</li>
            <li>In response to a request for information if we believe disclosure is in accordance with any applicable law, regulation, or legal process.</li>
          </ul>

          <h2 className="text-xl font-bold mt-8 mb-4">4. Security</h2>
          <p className="mb-4">
            Tessela takes reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.
          </p>

          <h2 className="text-xl font-bold mt-8 mb-4">5. Contact Us</h2>
          <p className="mb-4">
            If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@tessela.app" className="font-medium hover:underline">privacy@tessela.app</a>.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default PrivacyPolicy;
