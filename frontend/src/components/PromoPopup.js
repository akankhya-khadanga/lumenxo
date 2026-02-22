import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, TrendingUp } from 'lucide-react';

const PromoPopup = () => {
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const hasSeenPopup = sessionStorage.getItem('hasSeenPromo');
    if (!hasSeenPopup) {
      const timer = setTimeout(() => {
        setShowPopup(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setShowPopup(false);
    sessionStorage.setItem('hasSeenPromo', 'true');
  };

  return (
    <AnimatePresence>
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative max-w-lg w-full glass-card p-8 rounded-2xl border-2 border-blue-500/30"
          >
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
              data-testid="close-promo-popup"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>

              <h2 className="text-3xl font-bold mb-4 gradient-text">🎉 Limited Time Offer!</h2>

              <div className="space-y-4 mb-6">
                <div className="glass-card p-4 border border-yellow-500/30">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-1" />
                    <div className="text-left">
                      <h3 className="font-bold text-yellow-400 mb-1">Top 5 Interns Program</h3>
                      <p className="text-sm text-slate-300">
                        Get <span className="text-yellow-400 font-semibold">paid stipend up to ₹8,000/-</span> and work with us on <span className="font-semibold">industrial projects!</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-500/20 border border-blue-500/50 rounded-lg p-4">
                  <h3 className="font-bold text-2xl text-blue-400 mb-1">20% OFF</h3>
                  <p className="text-slate-300">Enroll now and get certified skills!</p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className="btn-primary w-full text-lg"
                data-testid="enroll-promo-button"
              >
                Explore Courses Now!
              </button>

              <p className="text-xs text-slate-500 mt-4">*Terms and conditions apply</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PromoPopup;