'use client'
import Modal from '@/components/ui/Modal'
import type { ReactNode } from 'react'
export default function MobileDrawer({ open,onClose,children }: {open:boolean;onClose:()=>void;children:ReactNode}){
 return <Modal id="mobile-navigation" isOpen={open} onClose={onClose} title="Navigation" variant="drawer" showCloseButton={false}>{children}</Modal>
}
