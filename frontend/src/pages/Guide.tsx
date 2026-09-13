import { motion } from 'framer-motion';
import { KeyIcon, EnvelopeIcon, RectangleGroupIcon, DocumentPlusIcon, ArrowTrendingUpIcon } from '@heroicons/react/24/outline';

export default function Guide() {
  const steps = [
    {
      title: "Step 1: Log In & Access",
      description: "Securely access your workspace using our robust login process. For rapid access, utilize the seamless GitHub OAuth integration to jump straight into your projects without managing additional credentials.",
      icon: KeyIcon,
    },
    {
      title: "Step 2: Building Your Team",
      description: "Collaboration is at the heart of Tessela. Use the Team Members button to send real SMTP email invitations to your colleagues. Once they accept, they'll instantly join your workspace and be assignable to tasks.",
      icon: EnvelopeIcon,
    },
    {
      title: "Step 3: Board Navigation & Categories",
      description: "Organize your workflow intuitively across four core Kanban columns: To-Do, In Progress, Review, and Completed. Seamlessly switch focus between categories and utilize buttery-smooth horizontal scrolling on mobile devices to stay productive anywhere.",
      icon: RectangleGroupIcon,
    },
    {
      title: "Step 4: Task Creation & Assignment",
      description: "Click \"Add Task\" to open the rich task modal. Assign real team members from the dynamic dropdown and set priority levels to highlight critical work. You can even drag and drop images directly into the task modal for instant visual context.",
      icon: DocumentPlusIcon,
    },
    {
      title: "Step 5: Completion & Weekly Goals",
      description: "Experience the satisfaction of getting things done. Dragging a task into the \"Completed\" column triggers a visual strike-through on the board and automatically advances the dynamic Weekly Goals progress bar, keeping team momentum high.",
      icon: ArrowTrendingUpIcon,
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="max-w-5xl mx-auto py-16 px-4 md:px-8 text-navy"
    >
      <div className="text-center mb-24">
        <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Mastering Tessela: The Complete Guide
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Explore the powerful features and fluid workflows designed to supercharge your team's productivity.
        </p>
      </div>

      <div>
        {steps.map((step, index) => {
          const isEven = index % 2 === 0;
          const Icon = step.icon;

          const TextContent = (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold font-display">{step.title}</h2>
              <p className="text-slate-600 leading-relaxed text-lg">
                {step.description}
              </p>
            </div>
          );

          const ImageContent = (
            <div className="rounded-2xl bg-slate-50 border border-slate-100 shadow-sm aspect-video flex flex-col items-center justify-center transform-gpu hover:shadow-md transition-shadow w-full">
              {/* TODO: Swap with actual application screenshot */}
              <Icon className="w-16 h-16 text-blue-500 opacity-80" />
            </div>
          );

          if (isEven) {
            return (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20 }}
                >
                  {TextContent}
                </motion.div>
              
                <motion.div 
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
                >
                  {ImageContent}
                </motion.div>
              </div>
            );
          } else {
            return (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20 }}
                  className="order-2 md:order-1"
                >
                  {ImageContent}
                </motion.div>
              
                <motion.div 
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
                  className="order-1 md:order-2"
                >
                  {TextContent}
                </motion.div>
              </div>
            );
          }
        })}
      </div>
    </motion.div>
  );
}
