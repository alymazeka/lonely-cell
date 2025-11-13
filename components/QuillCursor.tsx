import React from 'react';
import { WritingQuillIcon } from './icons/WritingQuillIcon';

interface QuillCursorProps {
    position: { x: number; y: number } | null;
    isVisible: boolean;
    isPecking: boolean;
}

export const QuillCursor: React.FC<QuillCursorProps> = ({ position, isVisible, isPecking }) => {
    if (!position) return null;

    const style: React.CSSProperties = {
        left: `${position.x}px`,
        top: `${position.y}px`,
        opacity: isVisible ? 1 : 0,
    };
    
    const animationClass = isVisible ? (isPecking ? 'quill-pecking' : 'quill-bobbing') : '';

    return (
        <div className={`quill-cursor ${animationClass}`} style={style}>
            <WritingQuillIcon className="w-8 h-8 themed-accent-text" />
        </div>
    );
};