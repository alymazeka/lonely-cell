import React from 'react';

interface TitleSuggestionsProps {
    suggestions: string[];
    onSelect: (title: string) => void;
    onClose: () => void;
}

export const TitleSuggestions: React.FC<TitleSuggestionsProps> = ({ suggestions, onSelect, onClose }) => {
    if (suggestions.length === 0) {
        return null;
    }

    return (
        <div 
            className="absolute top-full right-1/2 translate-x-1/2 mt-2 w-72 rounded-md themed-shadow-lg bg-[var(--color-bg-parchment)] ring-1 ring-black/5 focus:outline-none z-20"
        >
            <div className="py-2 px-2">
                <p className="text-xs themed-text-secondary px-2 pb-2">عناوين مقترحة:</p>
                {suggestions.map((title, index) => (
                    <button
                        key={index}
                        onClick={() => {
                            onSelect(title);
                            onClose();
                        }}
                        className="themed-text-primary block w-full text-right px-3 py-2 text-sm hover:bg-[var(--color-bg-secondary)] rounded-md"
                        style={{ fontFamily: "'Aref Ruqaa', serif" }}
                    >
                        {title}
                    </button>
                ))}
            </div>
        </div>
    );
};
