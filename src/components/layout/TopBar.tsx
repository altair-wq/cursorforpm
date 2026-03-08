import React, { useState } from 'react';
import { Sparkles, Download, Copy, Check } from 'lucide-react';
import { useAppContext } from '@/store/AppContext';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export default function TopBar() {
    const { state } = useAppContext();
    const [copyStatus, setCopyStatus] = useState<boolean>(false);

    const handleCopyMarkdown = () => {
        if (!state.generatedDocument) return;
        navigator.clipboard.writeText(state.generatedDocument);
        setCopyStatus(true);
        setTimeout(() => setCopyStatus(false), 2000);
    };

    const handleDownloadDocx = async () => {
        if (!state.generatedDocument) return;

        // Very basic markdown to DOCX conversion for MVP
        const paragraphs = state.generatedDocument.split('\n').map(line => {
            // rough heuristic for headers
            let headingLevel = 0;
            let text = line;
            if (line.startsWith('### ')) { headingLevel = 3; text = line.replace('### ', ''); }
            else if (line.startsWith('## ')) { headingLevel = 2; text = line.replace('## ', ''); }
            else if (line.startsWith('# ')) { headingLevel = 1; text = line.replace('# ', ''); }

            return new Paragraph({
                children: [
                    new TextRun({
                        text: text,
                        bold: headingLevel > 0 || text.includes('**'),
                        size: headingLevel === 1 ? 32 : headingLevel === 2 ? 28 : headingLevel === 3 ? 24 : 24,
                    })
                ],
                spacing: { after: 200 }
            });
        });

        const doc = new Document({
            sections: [{
                properties: {},
                children: paragraphs,
            }],
        });

        const blob = await Packer.toBlob(doc);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `InsightFlow_${state.selectedDocumentType.replace(/\s+/g, '_')}.docx`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-5 sticky top-0 z-10 shrink-0 shadow-sm">
            <div className="flex items-center gap-2.5">
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-1.5 rounded-lg shadow-sm">
                    <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h1 className="font-bold text-slate-800 tracking-tight">InsightFlow</h1>
            </div>

            <div className="flex items-center gap-3">
                {state.generatedDocument && (
                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4 duration-300">
                        <span className="text-[11px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 mr-2 flex items-center gap-1 shadow-sm">
                            <Check className="w-3 h-3" /> Ready
                        </span>

                        <button
                            onClick={handleCopyMarkdown}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-sm transition-all"
                        >
                            {copyStatus ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            {copyStatus ? 'Copied' : 'Copy MD'}
                        </button>

                        <button
                            onClick={handleDownloadDocx}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-sm transition-all"
                        >
                            <Download className="w-4 h-4" />
                            .docx
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
