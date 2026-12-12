'use client'
import DropdownMenu from '@/components/ui/DropdownMenu'
import type { ThemePreference } from '@/lib/ui/shell'
import ShellIcon from './ShellIcon'
export default function ThemeToggle({ value, onChange, compact = false, upward = false }: { value: ThemePreference; onChange: (theme: ThemePreference) => void; compact?: boolean; upward?: boolean }) {
  const choices: ThemePreference[] = ['system','light','dark']
  const label = value[0].toUpperCase()+value.slice(1)
  return <DropdownMenu label={`Appearance: ${label}`} placement={upward?'top-start':'bottom-end'} triggerClassName={compact?'h-11 w-11 p-2.5':'w-full justify-start px-3'} triggerContent={<><ShellIcon name={value==='light'?'sun':value==='dark'?'moon':'system'} className="shrink-0" />{!compact&&<><span className="flex-1 text-left">Appearance</span><span className="text-xs text-text-light">{label}</span></>}</>} items={choices.map(theme=>({id:theme,label:theme[0].toUpperCase()+theme.slice(1)+(value===theme?' (selected)':''),onSelect:()=>onChange(theme)}))} />
}
