import React, { useState } from 'react';
import type { DramaticEffects } from '../types';
import { DRAMATIC_EFFECTS_OPTIONS } from '../constants';
import { CloseIcon } from './icons/CloseIcon';
import { DirectorIcon } from './icons/DirectorIcon';

interface DramaticEffectsPanelProps {
    isOpen: boolean;
    onClose: () => void;
    effects: Partial<DramaticEffects>;
    setEffects: React.Dispatch<React.SetStateAction<Partial<DramaticEffects>>>;
}

const AccordionItem: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="themed-border border-b">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-right"
            >
                <span className="font-bold themed-text-primary">{title}</span>
                <svg className={`w-5 h-5 themed-text-secondary transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="p-4 bg-[var(--color-bg-parchment)]/30">
                    {children}
                </div>
            )}
        </div>
    );
};

const CheckboxOption: React.FC<{ id: string; label: string; checked: boolean; onChange: (checked: boolean) => void; }> = ({ id, label, checked, onChange }) => (
    <div className="flex items-center gap-3 mb-2">
        <input
            type="checkbox"
            id={id}
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded themed-border bg-[var(--color-bg-parchment)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
        />
        <label htmlFor={id} className="text-sm themed-text-secondary cursor-pointer">{label}</label>
    </div>
);

export const DramaticEffectsPanel: React.FC<DramaticEffectsPanelProps> = ({ isOpen, onClose, effects, setEffects }) => {
    
    const handleEffectChange = (key: keyof DramaticEffects, value: boolean) => {
        setEffects(prev => ({ ...prev, [key]: value }));
    };

    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            ></div>
            <div
                className={`
                    fixed top-0 left-0 h-full themed-bg-secondary themed-border border-r-2 p-6
                    transition-transform duration-300 ease-in-out z-50
                    w-full max-w-lg
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold themed-text-primary flex items-center gap-2">
                        <DirectorIcon className="w-6 h-6 themed-accent-text" />
                        المؤثرات الدرامية
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full themed-accent-soft-bg-hover focus:outline-none themed-ring-focus focus:ring-2"
                        aria-label="إغلاق"
                    >
                        <CloseIcon className="w-6 h-6 themed-text-secondary" />
                    </button>
                </div>

                <div className="overflow-y-auto h-[calc(100%-8rem)] pr-2 bg-[var(--color-bg-parchment)] rounded-lg themed-shadow-inner">
                    {DRAMATIC_EFFECTS_OPTIONS.map((category) => (
                        <AccordionItem key={category.title} title={category.title}>
                            <div className="space-y-4">
                                {category.sections.map(section => (
                                    <div key={section.title}>
                                        <h4 className="font-bold themed-text-primary mb-2 text-md">{section.title}</h4>
                                        {section.options.map(option => (
                                            <CheckboxOption
                                                key={option.key}
                                                id={option.key}
                                                label={option.label}
                                                checked={!!effects[option.key as keyof DramaticEffects]}
                                                onChange={(checked) => handleEffectChange(option.key as keyof DramaticEffects, checked)}
                                            />
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </AccordionItem>
                    ))}
                </div>
                 <div className="absolute bottom-0 left-0 w-full p-6 bg-transparent">
                    <button
                        onClick={onClose}
                        className="w-full themed-accent-bg font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-100 themed-shadow-xl"
                    >
                        تطبيق وإغلاق
                    </button>
                </div>
            </div>
        </>
    );
};