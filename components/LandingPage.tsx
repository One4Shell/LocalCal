import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Shield, WifiOff, Download, ChevronRight, CheckCircle2, Lock, Zap } from 'lucide-react';

interface LandingPageProps {
  onLaunch: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunch }) => {
  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-white selection:bg-blue-100 dark:selection:bg-blue-900">
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <Calendar className="text-blue-600 h-8 w-8" />
              <span className="text-xl font-bold tracking-tight">LocalCal</span>
            </div>
            <button
              onClick={onLaunch}
              className="px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full font-medium text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              Launch App <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-semibold mb-6">
                v1.0 is now live • 100% Free & Open
              </span>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 pb-2">
                Your Schedule.<br />
                Your Data.<br />
                Your Device.
              </h1>
              <p className="mt-4 text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                A powerful, offline-capable calendar that runs entirely in your browser. 
                No servers, no tracking, no sign-ups. Just you and your time.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  onClick={onLaunch}
                  className="px-8 py-4 bg-blue-600 text-white rounded-full font-semibold text-lg hover:bg-blue-700 transition-all shadow-lg hover:shadow-blue-500/25 flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                  Start Planning Now
                </button>
                <a
                  href="#features"
                  className="px-8 py-4 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-full font-semibold text-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all w-full sm:w-auto justify-center flex items-center"
                >
                  Learn More
                </a>
              </div>
            </motion.div>
          </div>
        </div>
        
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] opacity-10 dark:opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-3xl animate-float"></div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-gray-50 dark:bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Why choose LocalCal?</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
              We stripped away the bloat and tracking to give you a pure productivity tool.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Shield className="w-8 h-8 text-green-500" />}
              title="Privacy First"
              description="Your data never leaves this device. Everything is stored in your browser's LocalStorage. No APIs, no cookies, no tracking."
            />
            <FeatureCard 
              icon={<WifiOff className="w-8 h-8 text-blue-500" />}
              title="Works Offline"
              description="No internet? No problem. LocalCal works perfectly without a connection, making it ideal for travel or secure environments."
            />
            <FeatureCard 
              icon={<Download className="w-8 h-8 text-purple-500" />}
              title="Data Ownership"
              description="Export your entire calendar database to JSON or download individual events as .ICS files anytime you want."
            />
            <FeatureCard 
              icon={<Zap className="w-8 h-8 text-yellow-500" />}
              title="Lightning Fast"
              description="Zero network latency means instant interactions. Switch views, add events, and search in milliseconds."
            />
            <FeatureCard 
              icon={<Lock className="w-8 h-8 text-red-500" />}
              title="No Sign-up"
              description="Forget passwords and email verifications. Just open the page and start organizing your life immediately."
            />
            <FeatureCard 
              icon={<CheckCircle2 className="w-8 h-8 text-teal-500" />}
              title="Productivity Focused"
              description="Clean interface inspired by the best, focusing purely on what matters: your schedule and tasks."
            />
          </div>
        </div>
      </section>

      {/* Preview Section */}
      <section className="py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="bg-gray-900 rounded-2xl p-4 md:p-8 shadow-2xl border border-gray-800">
              <div className="text-center mb-8">
                 <h3 className="text-2xl font-bold text-white mb-2">Beautiful Day, Week, and Month Views</h3>
                 <p className="text-gray-400">Switch perspectives instantly to visualize your workload.</p>
              </div>
              {/* Abstract Representation of the UI */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-90">
                 <div className="bg-gray-800 h-48 rounded-lg animate-pulse"></div>
                 <div className="bg-gray-800 h-48 rounded-lg animate-pulse delay-75"></div>
                 <div className="bg-gray-800 h-48 rounded-lg animate-pulse delay-150"></div>
              </div>
              <div className="mt-8 text-center">
                 <button onClick={onLaunch} className="text-blue-400 hover:text-blue-300 font-medium flex items-center justify-center gap-2 mx-auto">
                    Try the interactive demo <ChevronRight size={16} />
                 </button>
              </div>
           </div>
        </div>
      </section>

      {/* SEO Content / FAQ */}
      <section className="py-24 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold mb-12 text-center">Frequently Asked Questions</h2>
          
          <div className="space-y-8">
            <FAQItem 
              question="Where is my data stored?"
              answer="LocalCal uses the LocalStorage API within your web browser. This means your data literally lives on your hard drive, managed by Chrome, Safari, or Firefox. We do not have a database."
            />
             <FAQItem 
              question="Can I sync across devices?"
              answer="Because LocalCal is offline and privacy-first, there is no automatic cloud sync. However, you can use the 'Backup Data' feature to export a JSON file and import it on another device."
            />
             <FAQItem 
              question="Is it really free?"
              answer="Yes. LocalCal is a static web application. Since we don't host your data, we have zero server costs, allowing us to offer this tool completely free forever."
            />
             <FAQItem 
              question="What happens if I clear my browser cache?"
              answer="If you clear your browser's 'Local Storage' or 'Site Data', your events will be deleted. We highly recommend regularly using the Backup feature to save a copy of your schedule."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-gray-950 py-12 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
           <div className="flex items-center justify-center gap-2 mb-4">
              <Calendar className="text-gray-400 h-6 w-6" />
              <span className="text-lg font-bold text-gray-500">LocalCal</span>
           </div>
           <p className="text-gray-400 text-sm mb-6">
             © {new Date().getFullYear()} LocalCal. Built with privacy in mind.
           </p>
           <div className="flex justify-center gap-6 text-sm text-gray-500">
             <a href="#" className="hover:text-blue-500">Privacy Policy</a>
             <a href="#" className="hover:text-blue-500">Terms of Service</a>
             <a href="#" className="hover:text-blue-500">GitHub</a>
           </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700"
  >
    <div className="mb-4 bg-gray-50 dark:bg-gray-900 w-14 h-14 rounded-xl flex items-center justify-center">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-2">{title}</h3>
    <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
  </motion.div>
);

const FAQItem = ({ question, answer }: { question: string, answer: string }) => (
  <div className="border-b border-gray-100 dark:border-gray-800 pb-6">
    <h4 className="text-lg font-bold mb-2">{question}</h4>
    <p className="text-gray-600 dark:text-gray-400">{answer}</p>
  </div>
);