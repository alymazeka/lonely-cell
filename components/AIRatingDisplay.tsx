import React from 'react';
import type { AIRating } from '../types';
import { StarIcon } from './icons/StarIcon';

interface AIRatingDisplayProps {
    rating: AIRating | null;
    isRating: boolean;
    error: string | null;
}

const ProgressBar: React.FC<{ label: string; score: number }> = ({ label, score }) => {
    const percentage = score * 10;
    return (
        <div>
            <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-bold themed-text-secondary">{label}</span>
                <span className="text-sm font-bold themed-accent-text">{score} / 10</span>
            </div>
            <div className="w-full bg-[var(--color-accent-soft-hover)] rounded-full h-2.5">
                <div
                    className="bg-[var(--color-accent)] h-2.5 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                ></div>
            </div>
        </div>
    );
};

export const AIRatingDisplay: React.FC<AIRatingDisplayProps> = ({ rating, isRating, error }) => {
    if (!rating && !isRating && !error) {
        return null;
    }

    const renderContent = () => {
        if (isRating) {
            return <p className="themed-text-secondary text-center animate-pulse">الناقد الآلي يحلل مخطوطتك...</p>;
        }
        if (error) {
            return <p className="themed-error-text text-center font-semibold">{error}</p>;
        }
        if (rating) {
            return (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <ProgressBar label="الحبكة" score={rating.plot} />
                        <ProgressBar label="الشخصيات" score={rating.character} />
                        <ProgressBar label="الأصالة" score={rating.originality} />
                        <ProgressBar label="الأسلوب" score={rating.style} />
                    </div>
                    <div>
                         <h5 className="text-sm font-bold themed-text-secondary mb-1">مبررات الناقد الآلي:</h5>
                         <p className="whitespace-pre-wrap leading-relaxed text-md italic bg-[var(--color-accent-soft-hover)] p-3 rounded-md">{rating.justification}</p>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="mt-4 bg-[var(--color-accent-soft-hover)]/50 themed-border border-t-2 border-dashed p-4 rounded-b-lg">
            <h4 className="text-lg font-bold themed-text-primary mb-3 flex items-center gap-2">
                <StarIcon className="w-5 h-5 themed-accent-text" />
                بطاقة تقييم الذكاء الاصطناعي
            </h4>
            <div className="themed-text-primary/90">
                {renderContent()}
            </div>
        </div>
    );
};
