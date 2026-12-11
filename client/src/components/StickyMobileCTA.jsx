import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';

export default function StickyMobileCTA() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  
  // Hide on admin pages where it doesn't make sense
  const isAdmin = location.pathname.startsWith('/admin');
  const isBookingFlow = location.pathname === '/checkout' || location.pathname === '/login' || location.pathname === '/register';
  
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  
  const shouldShow = visible && !isAdmin && !isBookingFlow;
  
  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="fixed bottom-4 left-4 right-4 z-40 md:hidden"
        >
          <Link
            to="/clinics"
            className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 rounded-2xl shadow-2xl shadow-brand-600/30 active:scale-[0.98] transition-all"
          >
            <Search className="w-5 h-5" />
            Find a Clinic
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}