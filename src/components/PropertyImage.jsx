import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Home } from 'lucide-react';
export const PropertyImage = ({ src, alt, className = 'h-full w-full object-cover', }) => {
    const [hasError, setHasError] = useState(false);
    if (!src || hasError) {
        return (_jsxs("div", { role: "img", "aria-label": alt, className: `flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF5F3] via-[#F4F7F6] to-[#E2E8F0] text-[#528B7E] p-4 text-center ${className}`, children: [_jsx(Home, { className: "w-8 h-8 mb-2 opacity-75", strokeWidth: 1.6 }), _jsx("span", { className: "text-xs font-medium text-[#64748B] line-clamp-2 max-w-[180px]", children: alt })] }));
    }
    return (_jsx("img", { src: src, alt: alt, referrerPolicy: "no-referrer", loading: "lazy", onError: () => setHasError(true), className: className }));
};
