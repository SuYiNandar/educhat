export type ThemePreference = 'system' | 'light' | 'dark'
export function shellPreferences(theme?: string, sidebar?: string) {
  return { theme: (theme === 'light' || theme === 'dark' ? theme : 'system') as ThemePreference, collapsed: sidebar === 'collapsed' }
}
export function navigationActive(path: string, href: string) {
  if (href === '/student' || href === '/teacher') return path === href
  if (href === '/student/ai-chats' && path.startsWith('/student/chat/')) return true
  return path === href || path.startsWith(href + '/')
}
export function shellContext(path: string, role: 'student' | 'teacher') {
  const home = '/' + role
  if (path.startsWith('/student/campus-assistant')) return { home, title: 'Campus Assistant', parent: { href: '/student/campus-assistant', label: 'Campus FAQs' }, conversation: path !== '/student/campus-assistant' }
  if (path.startsWith('/teacher/subjects/')) return { home, title: 'Subject details', parent: { href: '/teacher/subjects', label: 'My subjects' }, conversation: false }
  if (path.startsWith('/student/chat/')) return { home, title: 'AI conversation', parent: { href: '/student/ai-chats', label: 'AI conversations' }, conversation: true }
  if (/\/(student|teacher)\/messages\//.test(path)) return { home, title: 'Conversation', parent: { href: home + '/messages', label: role === 'teacher' ? 'Student inbox' : 'Teacher messages' }, conversation: true }
  const title = path.endsWith('/subjects') ? 'My subjects' : path.endsWith('/ai-chats') ? 'AI conversations' : path.endsWith('/messages') ? (role === 'teacher' ? 'Student inbox' : 'Teacher messages') : 'Overview'
  return { home, title, parent: null, conversation: false }
}
/** Only non-sensitive, enumerated appearance preferences. Never auth storage. */
export function saveShellPreference(name: 'educhat-theme' | 'educhat-sidebar', value: ThemePreference | 'collapsed' | 'expanded') {
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`
}
