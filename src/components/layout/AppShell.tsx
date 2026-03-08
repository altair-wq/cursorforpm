import React from 'react';
import TopBar from './TopBar';

interface AppShellProps {
    children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
    return (
        <div className="flex flex-col h-screen bg-[#FBFBFA] text-slate-800 overflow-hidden font-sans">
            <TopBar />
            <main className="flex-1 flex overflow-hidden">
                {children}
            </main>
        </div>
    );
}
