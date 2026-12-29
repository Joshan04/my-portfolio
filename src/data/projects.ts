import { LINKS } from '../lib/links';

export interface ProjectScreen {
  key: string;
  label: string;
  src: string;
  alt: string;
}

export interface ProjectEntry {
  id: 'good-ledger' | 'taskflow';
  title: string;
  year: string;
  oneLiner: string;
  story: string;
  details: string[];
  stack: string;
  live: string;
  github: string;
  hostingNote?: string;
  screens: ProjectScreen[];
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'good-ledger',
    title: 'Good Ledger',
    year: '2026',
    oneLiner: 'A personal money tracker where you enter your own numbers.',
    story:
      'Many money apps rely on bank links that break or hide how your totals add up. I built Good Ledger to keep your data in SQLite on the server, so your balances, budgets, and monthly bills stay clear and easy to check.',
    details: [
      'Saves every amount in cents as whole numbers, so the math never gets rounded the wrong way.',
      'Keeps planned bills separate from your real spending until you confirm them.',
      'Remembers your original billing day in shorter months, so a bill set for the 31st falls on Feb 28 and goes back to Mar 31.',
    ],
    stack: 'Vue 3 · Vite · Express · SQLite · Sessions',
    live: LINKS.projects.goodLedger.live,
    github: LINKS.projects.goodLedger.github,
    hostingNote: 'Hosted on a free Render server, so the first load can take about 30 seconds. Try it with the demo account, as saved data may be erased.',
    screens: [
      {
        key: 'overview',
        label: 'Overview',
        src: '/projects/good-ledger-dashboard.jpg',
        alt: 'Good Ledger monthly overview dashboard showing income, spending, net cash flow, and category budgets',
      },
      {
        key: 'signin',
        label: 'Sign in',
        src: '/projects/good-ledger-signin.jpg',
        alt: 'Good Ledger sign in page with Demo Ledger option',
      },
    ],
  },
  {
    id: 'taskflow',
    title: 'Taskflow',
    year: '2026',
    oneLiner: 'A task app you can install on your phone or use in a browser.',
    story:
      'I built Taskflow because I wanted a fast task list that feels good on both a phone and a laptop, without menus jumping out of place or edits getting lost.',
    details: [
      'Fixed date and tag pickers so they open in the right spot on both mobile and desktop.',
      'Connected Zustand and Firestore so lists, subtasks, notes, and filters stay fast.',
      'Made it installable as a PWA with quick search, lists, tags, and dark or light mode.',
    ],
    stack: 'React · TypeScript · Vite · Tailwind · Zustand · Firebase',
    live: LINKS.projects.taskflow.live,
    github: LINKS.projects.taskflow.github,
    screens: [
      {
        key: 'workspace',
        label: 'Workspace',
        src: '/projects/taskflow.jpg',
        alt: 'Taskflow workspace showing sidebar lists, tags, search bar, and install prompt',
      },
    ],
  },
];
