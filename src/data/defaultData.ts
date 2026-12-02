import { Group, Program } from '../types';

export const DEFAULT_GROUPS: Group[] = [
  {
    id: 'grp-main',
    name: 'Мої скрипти',
    isCollapsed: false,
    order: 1,
  },
  {
    id: 'grp-utilities',
    name: 'Утиліти',
    isCollapsed: false,
    order: 2,
  },
];

export const DEFAULT_PROGRAMS: Program[] = [];
