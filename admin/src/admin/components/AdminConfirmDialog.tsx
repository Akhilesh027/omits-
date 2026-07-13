import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';

interface AdminConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description?: string;
  type?: 'approve' | 'reject' | 'changes' | 'confirm';
  onConfirm: (notes: string) => void;
  onClose: () => void;
  placeholder?: string;
  confirmText?: string;
}

export const AdminConfirmDialog: React.FC<AdminConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  type = 'confirm',
  onConfirm,
  onClose,
  placeholder = 'Add your internal notes here...',
  confirmText,
}) => {
  const [notes, setNotes] = useState('');

  // Reset notes when dialog state changes
  useEffect(() => {
    if (isOpen) {
      setNotes('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(notes);
  };

  const getThemeStyles = () => {
    switch (type) {
      case 'approve':
        return {
          buttonBg: 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 text-white',
          accentBorder: 'border-emerald-500',
          confirmLabel: confirmText || 'Approve',
        };
      case 'reject':
        return {
          buttonBg: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 text-white',
          accentBorder: 'border-rose-500',
          confirmLabel: confirmText || 'Reject',
        };
      case 'changes':
        return {
          buttonBg: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500 text-white',
          accentBorder: 'border-amber-500',
          confirmLabel: confirmText || 'Request Changes',
        };
      default:
        return {
          buttonBg: 'bg-brand-600 hover:bg-brand-700 focus:ring-brand-500 text-white',
          accentBorder: 'border-brand-500',
          confirmLabel: confirmText || 'Confirm',
        };
    }
  };

  const theme = getThemeStyles();

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog container */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-880 card-shadow animate-fade-in z-10">
        {/* Header */}
        <div className={`flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4`}>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            {type === 'reject' && <AlertTriangle size={18} className="text-rose-500" />}
            {type === 'changes' && <AlertTriangle size={18} className="text-amber-500" />}
            {title}
          </h3>
          <button 
            onClick={onClose} 
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleConfirm}>
          <div className="px-6 py-4 space-y-4">
            {description && (
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed text-left">
                {description}
              </p>
            )}

            {/* Note text area if not a plain confirmation */}
            {type !== 'confirm' && (
              <div className="space-y-1.5 text-left">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {type === 'reject' ? 'Rejection Reason' : type === 'changes' ? 'Changes Instructions' : 'Moderation Note'}
                </label>
                <textarea
                  required={type === 'reject' || type === 'changes'}
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-brand-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:focus:border-brand-500 transition-all resize-none"
                />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`rounded-xl px-4.5 py-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all ${theme.buttonBg}`}
            >
              {theme.confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
export default AdminConfirmDialog;
