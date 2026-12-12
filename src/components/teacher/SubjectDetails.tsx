import type {Subject} from '@/types'
/** Native disclosure keeps complete context available without hover or a new dialog. */
export default function SubjectDetails({subject}:{subject:Pick<Subject,'name'|'description'>}){
 return <details className="mt-2 min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]"><summary className="min-h-11 cursor-pointer rounded-control py-3 font-medium text-primary">Full subject details</summary><dl className="space-y-3 border-t border-border py-3"><div><dt className="text-xs font-medium text-text-light">Subject name</dt><dd dir="auto" className="mt-1 whitespace-pre-wrap">{subject.name}</dd></div><div><dt className="text-xs font-medium text-text-light">Description</dt><dd dir="auto" className="mt-1 whitespace-pre-wrap text-text-light">{subject.description||'No description provided.'}</dd></div></dl></details>
}
