import React, { useRef } from 'react';
import Papa from 'papaparse';
import { UploadCloud } from 'lucide-react';
import { useAppContext } from '@/store/AppContext';
import { SignalType } from '@/types';

export default function FileUpload() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { dispatch } = useAppContext();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const fileExt = file.name.split('.').pop()?.toLowerCase();

        const reader = new FileReader();

        reader.onload = (event) => {
            const text = event.target?.result as string;
            if (!text) return;

            if (fileExt === 'csv') {
                Papa.parse(text, {
                    header: true,
                    skipEmptyLines: true,
                    complete: (results) => {
                        // Assume the CSV has 'title', 'content', 'type' columns, or default to general mapping
                        results.data.forEach((row: any) => {
                            const content = row.content || Object.values(row).join(' ');
                            if (!content.trim()) return;

                            let type: SignalType = 'note';
                            const rawType = (row.type || 'note').toLowerCase();
                            if (['feedback', 'interview', 'analytics', 'competitor', 'note'].includes(rawType)) {
                                type = rawType as SignalType;
                            }

                            dispatch({
                                type: 'ADD_SIGNAL',
                                payload: {
                                    title: row.title || `Imported Row`,
                                    type,
                                    content,
                                },
                            });
                        });
                    },
                });
            } else if (fileExt === 'txt' || fileExt === 'md') {
                dispatch({
                    type: 'ADD_SIGNAL',
                    payload: {
                        title: file.name,
                        type: 'note',
                        content: text,
                    },
                });
            }

            // Reset the input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        };

        reader.readAsText(file);
    };

    return (
        <div>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".txt,.md,.csv"
                className="hidden"
            />
            <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors border border-slate-200"
            >
                <UploadCloud className="w-4 h-4" />
                Upload .txt, .csv
            </button>
        </div>
    );
}
