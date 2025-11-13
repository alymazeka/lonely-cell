import React from 'react';
import type { Character, Headline } from '../types';
import { UsersIcon } from './icons/UsersIcon';
import { ListIcon } from './icons/ListIcon';

interface ContentSidebarProps {
    contentType: 'story' | 'article';
    characters: Character[];
    headlines: Headline[];
    isAnalyzing: boolean;
}

const SidebarLoading: React.FC = () => (
    <div className="text-center themed-text-secondary flex flex-col items-center justify-center h-full p-4">
        <svg className="animate-spin h-6 w-6 themed-accent-text mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-sm font-semibold">جاري تحليل النص...</p>
    </div>
);

export const ContentSidebar: React.FC<ContentSidebarProps> = ({ contentType, characters, headlines, isAnalyzing }) => {
    
    const renderContent = () => {
        if (isAnalyzing) {
            return <SidebarLoading />;
        }

        if (contentType === 'story') {
            if (characters.length === 0) {
                return <p className="text-center themed-text-secondary p-4 text-sm">لم يتم العثور على شخصيات.</p>;
            }
            return (
                <ul className="space-y-3 p-4">
                    {characters.map((char, index) => (
                        <li key={index} className="bg-[var(--color-accent-soft-hover)] p-3 rounded-md">
                            <h4 className="font-bold themed-text-primary">{char.name}</h4>
                            <p className="text-sm themed-text-secondary"><span className="font-semibold">الدور:</span> {char.role}</p>
                            <p className="text-sm themed-text-secondary"><span className="font-semibold">العمر:</span> {char.age}</p>
                            <p className="text-sm themed-text-secondary mt-1 border-t themed-border pt-1"><span className="font-semibold">الوصف:</span> {char.description}</p>
                        </li>
                    ))}
                </ul>
            );
        }

        if (contentType === 'article') {
             if (headlines.length === 0) {
                return <p className="text-center themed-text-secondary p-4 text-sm">لم يتم العثور على عناوين رئيسية.</p>;
            }
            return (
                <ul className="space-y-3 p-4">
                    {headlines.map((headline, index) => (
                        <li key={index} className="bg-[var(--color-accent-soft-hover)] p-3 rounded-md">
                            <h4 className="font-bold themed-text-primary">{headline.title}</h4>
                            <p className="text-sm themed-text-secondary italic">"{headline.summary}"</p>
                        </li>
                    ))}
                </ul>
            );
        }
        
        return null;
    };

    const getTitle = () => {
        if (contentType === 'story') {
            return { title: 'الشخصيات', icon: <UsersIcon className="w-5 h-5 themed-accent-text" /> };
        }
        return { title: 'النقاط الرئيسية', icon: <ListIcon className="w-5 h-5 themed-accent-text" /> };
    }

    const { title, icon } = getTitle();

    return (
        <div className="themed-bg-secondary p-4 rounded-lg themed-shadow-lg themed-border border-2 h-full flex flex-col">
            <h3 className="text-lg font-bold themed-text-primary text-center flex-shrink-0 pb-3 themed-border border-b-2 flex items-center justify-center gap-2">
                {icon}
                {title}
            </h3>
            <div className="flex-grow overflow-y-auto mt-3 -mr-2 pr-2">
                {renderContent()}
            </div>
        </div>
    );
};