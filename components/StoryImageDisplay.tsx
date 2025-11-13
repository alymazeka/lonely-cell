import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { ShareIcon } from './icons/ShareIcon';

interface StoryImageDisplayProps {
    imageBase64: string;
}

// Helper to convert base64 to a File object for the Web Share API
const base64ToFile = (base64: string, filename: string): File | null => {
    try {
        const arr = base64.split(',');
        const mimeMatch = arr[0].match(/:(.*?);/);
        if (!mimeMatch) return null;
        
        const mime = mimeMatch[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while(n--){
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], filename, {type:mime});
    } catch (e) {
        console.error("Error converting base64 to file", e);
        return null;
    }
}

export const StoryImageDisplay: React.FC<StoryImageDisplayProps> = ({ imageBase64 }) => {
    const imageUrl = `data:image/png;base64,${imageBase64}`;
    
    const handleDownload = () => {
        const a = document.createElement('a');
        a.href = imageUrl;
        a.download = 'story-image.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleShare = async () => {
        const file = base64ToFile(imageUrl, 'story-image.png');
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({
                    files: [file],
                    title: 'صورة من مؤلف المخطوطات السحرية',
                    text: 'صورة تم إنشاؤها بواسطة الذكاء الاصطناعي بناءً على قصة.',
                });
            } catch (error) {
                console.error('Error sharing image:', error);
            }
        } else {
            alert('مشاركة الصور غير مدعومة في هذا المتصفح.');
        }
    };
    
    const buttonClass = "bg-black/50 hover:bg-black/70 text-white font-bold py-2 px-4 rounded-lg text-sm flex items-center gap-2 transition-colors";

    return (
        <div className="mb-6 relative group">
            <img 
                src={imageUrl} 
                alt="صورة تم إنشاؤها للقصة"
                className="rounded-lg w-full h-auto object-cover themed-shadow-xl"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4 rounded-lg">
                <button onClick={handleDownload} className={buttonClass}>
                    <DownloadIcon className="w-5 h-5" />
                    <span>تنزيل</span>
                </button>
                {navigator.share && (
                     <button onClick={handleShare} className={buttonClass}>
                        <ShareIcon className="w-5 h-5" />
                        <span>مشاركة</span>
                    </button>
                )}
            </div>
        </div>
    );
};
