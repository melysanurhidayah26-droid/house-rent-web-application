import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
const TONE_CLASSES = {
    success: 'bg-[#DCFCE7] text-[#166534]',
    warning: 'bg-[#FEF3C7] text-[#92400E]',
    danger: 'bg-[#FFE4E6] text-[#BE123C]',
};
export const StatusBadge = ({ label, tone }) => {
    return (_jsx("span", { className: `inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]}`, children: label }));
};
