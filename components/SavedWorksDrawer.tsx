import React from 'react';
import type { SavedWork } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { ArchiveIcon } from './icons/ArchiveIcon';
import { TrashIcon } from './icons/TrashIcon';
import { FolderOpenIcon } from './icons/FolderOpenIcon';

interface SavedWorksDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    works: SavedWork[];
    onLoadWork: (work: SavedWork) => void;
    onDeleteWork: (workId: string) => void;
}

export const SavedWorksDrawer: React.FC<SavedWorksDrawerProps> = ({ isOpen, onClose, works, onLoadWork, onDeleteWork }) => {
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
                        <ArchiveIcon className="w-6 h-6 themed-accent-text" />
                        الأرشيف
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full themed-accent-soft-bg-hover focus:outline-none themed-ring-focus focus:ring-2"
                        aria-label="إغلاق الأرشيف"
                    >
                        <CloseIcon className="w-6 h-6 themed-text-secondary" />
                    </button>
                </div>

                <div className="overflow-y-auto h-[calc(100%-4rem)] pr-2">
                    {works.length === 0 ? (
                        <div className="text-center themed-text-secondary mt-10">
                            <p>لم يتم حفظ أي أعمال بعد.</p>
                            <p>عندما تحفظ قصة أو مقالاً، سيظهر هنا.</p>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {works.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(work => (
                                <li key={work.id} className="bg-[var(--color-bg-parchment)] p-4 rounded-lg themed-shadow-md themed-border border flex flex-col gap-3">
                                    <div>
                                        <h3 className="font-bold themed-text-primary break-words">{work.title}</h3>
                                        <p className="text-xs themed-text-secondary">
                                            {work.type === 'story' ? 'قصة' : 'مقال'} - {new Date(work.createdAt).toLocaleString('ar-EG')}
                                        </p>
                                    </div>
                                    <p className="text-sm themed-text-secondary italic line-clamp-2">
                                        {work.content}
                                    </p>
                                    <div className="flex items-center justify-end gap-2 mt-2">
                                        <button 
                                            onClick={() => onDeleteWork(work.id)} 
                                            className="p-2 themed-text-secondary hover:themed-error-text transition-colors" 
                                            title="حذف">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                        <button 
                                            onClick={() => onLoadWork(work)} 
                                            className="themed-accent-bg font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2 transition-all duration-200 transform hover:scale-105 active:scale-95 border themed-border" 
                                            title="تحميل">
                                            <FolderOpenIcon className="w-5 h-5" />
                                            <span>تحميل</span>
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

            </div>
        </>
    );
};