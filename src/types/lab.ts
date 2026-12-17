export type LabPageId =
  | 'home'
  | 'profile'
  | 'comments'
  | 'login'
  | 'sqli'
  | 'xss'
  | 'crypto';

export interface LabUser {
  username: string;
  displayName: string;
  role: 'user' | 'admin';
}

export interface LabComment {
  id: string;
  author: string;
  role: string;
  time: string;
  content: string;
  isPayload?: boolean;
}

export interface StolenCookieRecord {
  time: string;
  cookie: string;
  source: string;
}

export interface LabProgress {
  sqliExploited: boolean;
  sqliDefended: boolean;
  xssExploited: boolean;
  xssDefended: boolean;
  cryptoWeakTested: boolean;
  cryptoDefended: boolean;
}

export const INITIAL_LAB_PROGRESS: LabProgress = {
  sqliExploited: false,
  sqliDefended: false,
  xssExploited: false,
  xssDefended: false,
  cryptoWeakTested: false,
  cryptoDefended: false,
};
