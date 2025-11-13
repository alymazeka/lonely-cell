import React from 'react';
import type { InspirationType } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface InspirationHubProps {
    isOpen: boolean;
    onClose: () => void;
    onGetInspiration: (type: InspirationType) => void;
    inspiration: string;
    isLoading: boolean;
}

const InspirationButton: React.FC<{ onClick: () => void; label: string; }> = ({ onClick, label }) => (
    <button
        onClick={onClick}
        className="w-full text-right p-3 rounded-md themed-text-primary bg-[var(--color-accent-soft-hover)] hover:bg-[var(--color-accent-soft)] transition-colors duration-200"
    >
        {label}
    </button>
);

export const InspirationHub: React.FC<InspirationHubProps> = ({
    isOpen,
    onClose,
    onGetInspiration,
    inspiration,
    isLoading,
}) => {
    return (
        <div
            className={`
                fixed top-0 left-0 h-full themed-bg-secondary themed-border border-r-2 p-6
                transition-transform duration-300 ease-in-out z-40
                w-full max-w-md
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}
        >
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold themed-text-primary flex items-center gap-2">
                    <SparklesIcon className="w-6 h-6 themed-accent-text" />
                    مركز الإلهام
                </h2>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full themed-accent-soft-bg-hover focus:outline-none themed-ring-focus focus:ring-2"
                >
                    <CloseIcon className="w-6 h-6 themed-text-secondary" />
                </button>
            </div>

            <div className="space-y-4 mb-6">
                <InspirationButton onClick={() => onGetInspiration('plotTwist')} label="اقترح تطورًا مفاجئًا في الحبكة" />
                <InspirationButton onClick={() => onGetInspiration('character')} label="صف شخصية جديدة" />
                <InspirationButton onClick={() => onGetInspiration('setting')} label="صف مكانًا جديدًا" />
                <InspirationButton onClick={() => onGetInspiration('dialogue')} label="اكتب حوارًا قصيرًا" />
                <InspirationButton onClick={() => onGetInspiration('name')} label="اقترح أسماء (لشخصيات أو أماكن)" />
            </div>

            <div className="h-px themed-border bg-[var(--color-border)] my-6"></div>

            <div className="bg-[var(--color-bg-parchment)]/50 p-4 rounded-md shadow-inner h-64 overflow-y-auto themed-text-primary">
                {isLoading ? (
                    <div className="flex items-center justify-center h-full themed-text-secondary">
                         <svg className="animate-spin h-6 w-6 mr-3 themed-accent-text" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        جاري البحث عن الإلهام...
                    </div>
                ) : inspiration ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">{inspiration}</p>
                ) : (
                    <p className="text-center themed-text-secondary">ستظهر الاقتراحات هنا.</p>
                )}
            </div>
        </div>
    );
};
