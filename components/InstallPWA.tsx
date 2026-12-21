import React from 'react';
import { Download } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallPWAProps {
    deferredPrompt: BeforeInstallPromptEvent;
    onInstalled: () => void;
}

export const InstallPWA: React.FC<InstallPWAProps> = ({ deferredPrompt, onInstalled }) => {
    const handleInstallClick = async () => {
        await deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            onInstalled();
        }
    };

    return (
        <button
            type="button"
            onClick={handleInstallClick}
            aria-label="Install Progressive Web App"
            className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] left-3 md:bottom-6 md:left-6 z-50 flex items-center gap-2 min-h-11 px-4 py-2.5 bg-neon-violet text-white rounded-full shadow-lg hover:bg-neon-purple transition-colors duration-200 cursor-pointer text-sm"
        >
            <Download size={18} aria-hidden="true" />
            <span className="font-semibold">Install App</span>
        </button>
    );
};
