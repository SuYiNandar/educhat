import type { ComponentProps } from 'react'
const paths = {
  overview: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  chat: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H7l-5 2 1.8-5A8.5 8.5 0 1 1 21 11.5Z',
  subjects: 'M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15',
  inbox: 'M3 4h18v16H3V4Zm0 9h5l2 3h4l2-3h5',
  plus: 'M12 5v14M5 12h14',
  collapse: 'M4 4h16v16H4V4Zm5 0v16m7-12-4 4 4 4',
  expand: 'M4 4h16v16H4V4Zm5 0v16m4-12 4 4-4 4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M6 18 18 6',
  chevron: 'm9 5 7 7-7 7',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20 14a8 8 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z',
  system: 'M3 4h18v13H3V4Zm5 17h8m-4-4v4',
  logout: 'M9 4H4v16h5m5-13 5 5-5 5m-6-5h11',
}
export type ShellIconName = keyof typeof paths
export default function ShellIcon({ name, ...props }: ComponentProps<'svg'> & { name: ShellIconName }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}><path d={paths[name]} /></svg>
}
