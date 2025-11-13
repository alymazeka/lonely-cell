import React, { useState } from 'react';
import type { WorldBookData, LoreItem } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { WorldBookIcon } from './icons/WorldBookIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { ai } from '../services/geminiService';

type LoreCategory = 'characters' | 'places' | 'items';

interface WorldBookModalProps {
    isOpen: boolean;
    onClose: () => void;
    worldBookData: WorldBookData;
    onSave: (data: WorldBookData) => void;
    onGenerateDetail: (itemName: string, itemType: 'character' | 'place' | 'item') => string;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex-1 py-3 px-2 text-md font-bold transition-colors duration-200 focus:outline-none themed-ring-focus focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-bg-secondary)] rounded-t-md ${
      active
        ? 'themed-text-primary border-b-2 themed-border bg-[var(--color-bg-parchment)]'
        : 'themed-text-secondary bg-[var(--color-bg-subtle)] themed-accent-soft-bg-hover'
    }`}
  >
    {children}
  </button>
);

export const WorldBookModal: React.FC<WorldBookModalProps> = ({ isOpen, onClose, worldBookData, onSave, onGenerateDetail }) => {
    const [activeTab, setActiveTab] = useState<LoreCategory>('characters');
    const [localData, setLocalData] = useState<WorldBookData>(worldBookData);
    const [newItemName, setNewItemName] = useState('');
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    React.useEffect(() => {
        setLocalData(worldBookData);
    }, [worldBookData]);

    const handleAddItem = () => {
        if (!newItemName.trim()) return;
        const newItem: LoreItem = {
            id: `${activeTab}_${Date.now()}`,
            name: newItemName.trim(),
            description: '',
        };
        const updatedData = {
            ...localData,
            [activeTab]: [...localData[activeTab], newItem],
        };
        setLocalData(updatedData);
        setNewItemName('');
    };
    
    const handleUpdateItem = (id: string, newDescription: string) => {
        const updatedData = {
            ...localData,
            [activeTab]: localData[activeTab].map(item =>
                item.id === id ? { ...item, description: newDescription } : item
            ),
        };
        setLocalData(updatedData);
    };

    const handleDeleteItem = (id: string) => {
        if (window.confirm("هل أنت متأكد من حذف هذا العنصر؟")) {
            const updatedData = {
                ...localData,
                [activeTab]: localData[activeTab].filter(item => item.id !== id),
            };
            setLocalData(updatedData);
        }
    };
    
    const handleGenerateDescription = async (item: LoreItem) => {
        setGeneratingId(item.id);
        try {
            const prompt = onGenerateDetail(item.name, activeTab.slice(0, -1) as any);
            const response = await ai.models.generateContent({model: 'gemini-2.5-flash', contents: prompt});
            handleUpdateItem(item.id, response.text);
        } catch (e) {
            console.error("Error generating lore detail", e);
            alert("فشل في إنشاء التفاصيل.");
        } finally {
            setGeneratingId(null);
        }
    };

    const handleSaveAndClose = () => {
        onSave(localData);
        onClose();
    };

    const getCategoryTitle = (category: LoreCategory) => {
        switch(category) {
            case 'characters': return 'الشخصيات';
            case 'places': return 'الأماكن';
            case 'items': return 'العناصر';
        }
    }

    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/70 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={handleSaveAndClose}
            ></div>
            <div
                className={`
                    fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 themed-bg-secondary themed-border border-2 p-6 rounded-lg
                    transition-all duration-300 ease-in-out z-50
                    w-full max-w-2xl h-[80vh] flex flex-col
                    ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
                `}
            >
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <h2 className="text-2xl font-bold themed-text-primary flex items-center gap-2">
                        <WorldBookIcon className="w-6 h-6 themed-accent-text" />
                        سِجِل العوالم
                    </h2>
                    <button
                        onClick={handleSaveAndClose}
                        className="p-2 rounded-full themed-accent-soft-bg-hover focus:outline-none themed-ring-focus focus:ring-2"
                        aria-label="حفظ وإغلاق"
                    >
                        <CloseIcon className="w-6 h-6 themed-text-secondary" />
                    </button>
                </div>
                
                <div className="flex themed-border border-b-2 flex-shrink-0">
                    <TabButton active={activeTab === 'characters'} onClick={() => setActiveTab('characters')}>الشخصيات</TabButton>
                    <TabButton active={activeTab === 'places'} onClick={() => setActiveTab('places')}>الأماكن</TabButton>
                    <TabButton active={activeTab === 'items'} onClick={() => setActiveTab('items')}>العناصر</TabButton>
                </div>

                <div className="flex-grow overflow-y-auto bg-[var(--color-bg-parchment)] p-4 rounded-b-md shadow-inner mt-[-1px]">
                     {localData[activeTab].length === 0 ? (
                        <p className="text-center themed-text-secondary mt-10">لا توجد إدخالات في قسم "{getCategoryTitle(activeTab)}".</p>
                    ) : (
                        <ul className="space-y-4">
                           {localData[activeTab].map(item => (
                               <li key={item.id} className="bg-[var(--color-bg-subtle)] p-3 rounded-md">
                                   <div className="flex justify-between items-center">
                                       <h4 className="font-bold themed-text-primary">{item.name}</h4>
                                       <button onClick={() => handleDeleteItem(item.id)} className="p-1 themed-text-secondary hover:themed-error-text transition-colors" title="حذف">
                                            <TrashIcon className="w-4 h-4" />
                                       </button>
                                   </div>
                                   <textarea 
                                        value={item.description}
                                        onChange={(e) => handleUpdateItem(item.id, e.target.value)}
                                        placeholder="أضف وصفًا..."
                                        rows={2}
                                        className="w-full bg-transparent p-1 rounded text-sm themed-text-secondary focus:outline-none focus:ring-1 themed-ring-focus mt-1"
                                    />
                                    <button 
                                        onClick={() => handleGenerateDescription(item)}
                                        disabled={generatingId === item.id}
                                        className="text-xs themed-accent-text hover:underline flex items-center gap-1 mt-1 disabled:opacity-50"
                                    >
                                        {generatingId === item.id ? (
                                            <>
                                                <svg className="animate-spin h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>
                                                <span>جاري الإنشاء...</span>
                                            </>
                                        ) : (
                                            <>
                                                <SparklesIcon className="w-3 h-3" />
                                                <span>إثراء بالتفاصيل</span>
                                            </>
                                        )}
                                    </button>
                               </li>
                           ))}
                        </ul>
                    )}
                </div>
                
                <div className="flex-shrink-0 mt-4">
                    <div className="flex gap-2">
                        <input 
                            type="text"
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                            placeholder={`أضف ${getCategoryTitle(activeTab).slice(0,-1)} جديد...`}
                            className="flex-grow w-full bg-[var(--color-bg-parchment)] border themed-border rounded-md p-3 themed-text-primary themed-ring-focus focus:ring-2 focus:border-[var(--color-accent)] transition-colors duration-200 themed-placeholder shadow-inner"
                        />
                        <button onClick={handleAddItem} className="themed-accent-bg p-3 rounded-lg" title="إضافة">
                            <PlusIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>

            </div>
        </>
    );
};

const PlusIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);
