import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div className="fixed bottom-5 right-5 z-[60] pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#541426]/95 border border-[#E5C991]/45 backdrop-blur-lg px-4 py-3 text-[13px] font-medium text-[#FAF7F2] shadow-[0_18px_40px_-14px_rgba(24,5,11,0.75)] max-w-sm"
            role="status"
          >
            {toast.tone === 'success' && (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ED1A0]" />
            )}
            {toast.tone === 'error' && (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F38C98]" />
            )}
            {toast.tone === 'info' && (
              <Info className="h-4 w-4 shrink-0 text-[#E5C991]" />
            )}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={onDismiss}
              className="ml-1 rounded-md p-0.5 text-[#FAF7F2]/65 hover:text-[#FAF7F2] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
