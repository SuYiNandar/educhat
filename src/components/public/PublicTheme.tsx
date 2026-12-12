import {cookies} from 'next/headers'
import type {ReactNode} from 'react'
import {shellPreferences} from '@/lib/ui/shell'
import PublicFrame from './PublicFrame'
export default async function PublicTheme({children,auth=false}:{children:ReactNode;auth?:boolean}){const jar=await cookies();return <PublicFrame auth={auth} initialTheme={shellPreferences(jar.get('educhat-theme')?.value).theme}>{children}</PublicFrame>}
