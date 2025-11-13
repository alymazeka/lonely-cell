import React, { useState } from 'react';
// FIX: Aliased the imported `CommunityRating` type to `CommunityRatingType`
// to resolve a name collision with the `CommunityRating` component.
import type { CommunityRating as CommunityRatingType } from '../types';
import { StarIcon } from './icons/StarIcon';
import { UserIcon } from './icons/UserIcon';

interface CommunityRatingProps {
    rating: CommunityRatingType | null;
    onRate: (score: number) => void;
}

export const CommunityRating: React.FC<CommunityRatingProps> = ({ rating, onRate }) => {
    const [hoverRating, setHoverRating] = useState(0);

    if (!rating) return null;

    const averageScore = rating.voteCount > 0 ? (rating.totalScore / rating.voteCount).toFixed(1) : 'N/A';

    return (
        <div className="mt-4 p-4 bg-[var(--color-bg-parchment)]/30 rounded-lg themed-border border-t-2 border-dashed">
            <h4 className="text-lg font-bold themed-text-primary mb-3 flex items-center gap-2">
                <UserIcon className="w-5 h-5 themed-accent-text" />
                تقييم القراء
            </h4>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2" onMouseLeave={() => setHoverRating(0)}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            onClick={() => onRate(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            className="focus:outline-none"
                            aria-label={`تقييم ${star} من 5`}
                        >
                            <StarIcon
                                className={`w-8 h-8 transition-colors duration-200 ${
                                    (hoverRating || Math.round(parseFloat(averageScore))) >= star
                                        ? 'themed-accent-text'
                                        : 'themed-text-secondary/50'
                                }`}
                                fill={(hoverRating || Math.round(parseFloat(averageScore))) >= star ? 'currentColor' : 'none'}
                            />
                        </button>
                    ))}
                </div>
                <div className="text-center sm:text-right themed-text-secondary">
                    <p className="font-bold text-lg themed-text-primary">{averageScore} <span className="text-sm">/ 5</span></p>
                    <p className="text-xs">من {rating.voteCount} تصويتًا</p>
                </div>
            </div>
        </div>
    );
};
