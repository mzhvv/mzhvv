import { UserRoundIcon, type LucideIcon } from 'lucide-react';
import type { UserRole } from './types';

export interface DemoAccount {
  username: string;
  label: string;
  email: string;
  password: string;
  role: UserRole;
  icon: LucideIcon;
  description: string;
}

/**
 * Demo-only credentials matching prisma/seed.ts in the auth backend.
 * Passwords are public demo values, not production secrets. In a real product
 * the password is never shipped to the browser — VITE_DEMO_MODE=false clears
 * the prefilled value and forces manual input.
 */
export const demoAccounts: DemoAccount[] = [
  {
    username: 'user1',
    label: 'User 1',
    email: 'user1@example.com',
    password: 'User1#2026',
    role: 'USER',
    icon: UserRoundIcon,
    description: 'Стандартный профиль',
  },
  {
    username: 'user2',
    label: 'User 2',
    email: 'user2@example.com',
    password: 'User2#2026',
    role: 'USER',
    icon: UserRoundIcon,
    description: 'Стандартный профиль',
  },
  {
    username: 'user3',
    label: 'User 3',
    email: 'user3@example.com',
    password: 'User3#2026',
    role: 'USER',
    icon: UserRoundIcon,
    description: 'Стандартный профиль',
  },
];

export const defaultDemoAccount = demoAccounts[0];
