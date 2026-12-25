import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
export const ToastContainer = ({ toasts, onDismiss, }) => {
    if (toasts.length === 0)
        return null;
    return (_jsx("div", { "aria-live": "polite", className: "fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none", children: toasts.map((toast) => {
            const toneClasses = toast.variant === 'success'
                ? 'bg-white border-[#BBF7D0] text-[#166534]'
                : toast.variant === 'warning'
                    ? 'bg-white border-[#FDE68A] text-[#92400E]'
                    : toast.variant === 'error'
                        ? 'bg-white border-[#FECDD3] text-[#BE123C]'
                        : 'bg-white border-[#CBD5E1] text-[#1E293B]';
            const Icon = toast.variant === 'success'
                ? CheckCircle2
                : toast.variant === 'error' || toast.variant === 'warning'
                    ? AlertCircle
                    : Info;
            return (_jsxs("div", { role: "status", className: `pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg shadow-slate-900/5 transition-all ${toneClasses}`, children: [_jsx(Icon, { className: "w-5 h-5 shrink-0 mt-0.5", "aria-hidden": "true" }), _jsx("p", { className: "text-sm font-medium flex-1 leading-snug text-[#1E293B]", children: toast.message }), _jsx("button", { type: "button", onClick: () => onDismiss(toast.id), "aria-label": "Tutup notifikasi", className: "min-h-[32px] min-w-[32px] -mr-1 -mt-1 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#1E293B] hover:bg-slate-100 transition-colors", children: _jsx(X, { className: "w-4 h-4" }) })] }, toast.id));
        }) }));
};
