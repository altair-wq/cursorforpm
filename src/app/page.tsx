'use client';

import React from 'react';
import { AppProvider } from '@/store/AppContext';
import AppShell from '@/components/layout/AppShell';
import SignalInbox from '@/components/inbox/SignalInbox';
import DocumentWorkspace from '@/components/workspace/DocumentWorkspace';

export default function Home() {
  return (
    <AppProvider>
      <AppShell>
        <SignalInbox />
        <DocumentWorkspace />
      </AppShell>
    </AppProvider>
  );
}
