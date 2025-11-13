import React from 'react';

interface StoryEvaluationProps {
    evaluation: string;
    isEvaluating: boolean;
    error: string | null;
}

export const StoryEvaluation: React.FC<StoryEvaluationProps> = ({ evaluation, isEvaluating, error }) => {
    if (!evaluation && !isEvaluating && !error) {
        return null;
    }

    const renderContent = () => {
        if (isEvaluating) {
            return <p className="themed-text-secondary text-center animate-pulse">الناقد يقرأ مخطوطتك بعناية...</p>;
        }
        if (error) {
            return <p className="themed-error-text text-center font-semibold">{error}</p>;
        }
        if (evaluation) {
            return <p className="whitespace-pre-wrap leading-relaxed text-md italic">{evaluation}</p>;
        }
        return null;
    };

    return (
        <div className="mt-4 bg-[var(--color-accent-soft-hover)] themed-border border-t-2 border-dashed p-4 rounded-b-lg">
            <h4 className="text-sm font-bold themed-text-secondary mb-2">رأي الناقد الأدبي:</h4>
            <div className="themed-text-primary/90">
                {renderContent()}
            </div>
        </div>
    );
};
