import { Signal } from '@/types';

export const demoSignals: Signal[] = [
    {
        id: "Signal 1",
        title: "User Interview: Sarah (Enterprise)",
        type: "interview",
        content: "Sarah mentioned that the new dashboard is much faster, but she can't find the export button. She said she needs to download the weekly report as a CSV for her manager, and the current flow takes 5 clicks instead of 2. She also noted the typography feels 'cramped'."
    },
    {
        id: "Signal 2",
        title: "Support Ticket #49281",
        type: "feedback",
        content: "Customer complained that the onboarding tutorial gets stuck on step 3. They tried refreshing but it keeps looping back. They are using Safari on macOS. Also mentioned they couldn't find where to invite team members."
    },
    {
        id: "Signal 3",
        title: "NPS Comment - Score 6",
        type: "feedback",
        content: "The product is okay but adding new projects is incredibly confusing. Why do I have to go through the settings menu? Should be a big button on the homepage. Otherwise, the analytics are great."
    },
    {
        id: "Signal 4",
        title: "Weekly Analytics Summary",
        type: "analytics",
        content: "Drop-off rate at the 'Invite Team' step increased from 15% to 42% this week after the navigation redesign. Session duration is up by 12%, mostly on the reports page."
    },
    {
        id: "Signal 5",
        title: "Competitor Update: Linear",
        type: "competitor",
        content: "Linear just released a new 'Insights' tab that automatically groups similar tickets using AI. It looks really slick and their users are raving about it on Twitter. We need to match this capability soon to retain our larger accounts."
    }
];
