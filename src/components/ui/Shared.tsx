import React, { useEffect } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { UserProfile } from '../../types';

export const COLLEGE_LOGO_SRC =
  '/assets/aistudio/IMG_897a5c56-0092-4ba0-aaff-7dd0dcfa6987_b01b316a.jpg';

export const MsgiCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 32,
  className = '',
}) => {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-xl bg-white overflow-hidden border border-slate-200/80 flex items-center justify-center shrink-0 shadow-xs ${className}`}
    >
      {!imgError ? (
        <img
          src={COLLEGE_LOGO_SRC}
          alt="Meenakshi Sundararajan Group of Institutions Logo"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center scale-[1.08]"
        />
      ) : (
        <span className="font-display font-bold text-xs text-[#0B1F3A]">MSGI</span>
      )}
    </div>
  );
};

export const Avatar: React.FC<{
  user: Pick<UserProfile, 'initials' | 'avatarTone' | 'fullName' | 'verificationStatus' | 'role'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showVerified?: boolean;
}> = ({ user, size = 'md', showVerified = false }) => {
  const sizeMap = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  return (
    <div className="relative shrink-0 inline-flex">
      <div
        className={`${sizeMap[size]} ${user.avatarTone} rounded-full flex items-center justify-center font-display font-semibold tracking-tight select-none ring-2 ring-white`}
        aria-label={user.fullName}
      >
        {user.initials}
      </div>
      {showVerified && user.verificationStatus === 'verified' && user.role === 'alumni' && (
        <span
          title="Verified MSGI Alumnus"
          className="absolute -bottom-0.5 -right-0.5 bg-white rounded-full p-0.5 shadow-sm"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
        </span>
      )}
    </div>
  );
};

export const ModalSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 shrink-0" />
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-display font-bold text-[#0B1F3A] truncate">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center flex flex-col items-center justify-center">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[#0B1F3A] flex items-center justify-center mb-3">
      {icon}
    </div>
    <h3 className="text-base font-display font-semibold text-slate-900">{title}</h3>
    <p className="text-sm text-slate-500 max-w-sm mt-1">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium rounded-xl hover:bg-[#132f57] transition-colors whitespace-nowrap"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel }) => (
  <ModalSheet open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
    <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
    <div className="flex items-center justify-end gap-3 mt-6">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="px-4 py-2.5 text-sm font-medium text-white bg-[#0B1F3A] hover:bg-[#132f57] rounded-xl transition-colors"
      >
        {confirmLabel}
      </button>
    </div>
  </ModalSheet>
);

export const ResilientImage: React.FC<{
  src?: string;
  alt: string;
  fallbackTitle: string;
  palette?: string;
  className?: string;
  fit?: 'cover' | 'contain';
}> = ({
  src,
  alt,
  fallbackTitle,
  palette = 'from-[#0B1F3A] to-[#0D9488]',
  className = '',
  fit = 'cover',
}) => {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br ${palette} flex flex-col justify-between p-5 text-white ${className}`}
      >
        <div className="flex items-center justify-between text-xs text-white/75 font-medium">
          <span>MSGI Campus Archive</span>
          <span>Chennai</span>
        </div>
        <p className="font-display font-bold text-lg leading-snug text-balance">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
    />
  );
};

export const ToastBanner: React.FC<{
  toast: { id: string; text: string; tone: 'success' | 'info' | 'warning' } | null;
}> = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 w-full max-w-md pointer-events-none">
      <div className="bg-[#0B1F3A] text-white px-4 py-3 rounded-2xl shadow-xl border border-white/10 flex items-center gap-2.5 text-sm font-medium">
        <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" />
        <span className="truncate">{toast.text}</span>
      </div>
    </div>
  );
};
