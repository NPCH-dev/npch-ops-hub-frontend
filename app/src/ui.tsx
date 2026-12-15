import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'ghost' | 'danger' }
export function Btn({ variant = 'solid', className, ...p }: BtnProps) {
  const v = variant === 'ghost' ? 'bg-transparent border border-line text-fg hover:bg-surface2'
    : variant === 'danger' ? 'bg-bad text-white border border-transparent hover:opacity-90'
    : 'bg-accent text-accent-fg border border-transparent hover:bg-accent2'
  return <button {...p} className={cx('inline-flex items-center justify-center gap-1.5 rounded-ui px-3.5 py-2 text-[13px] cursor-pointer min-h-9 disabled:opacity-50 disabled:cursor-default', v, className)} />
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('bg-surface border border-line rounded-lg p-3.5 shadow-card min-w-0', className)}>{children}</div>
}

export function Pill({ tone = 'accent', children }: { tone?: 'accent' | 'ok' | 'warn' | 'bad'; children: ReactNode }) {
  const t = { accent: 'bg-accent-soft text-accent', ok: 'bg-ok-soft text-ok', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad' }[tone]
  return <span className={cx('inline-block rounded-full px-2 py-0.5 text-[11px] font-medium mr-1', t)}>{children}</span>
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <label className={cx('flex flex-col gap-1 text-xs text-fg2', className)}>{label}{children}</label>
}

export const inputCls = 'w-full min-h-9 rounded-ui border border-line bg-page px-2.5 py-2 text-[13px] text-fg outline-none focus:border-accent'
export function Input(p: InputHTMLAttributes<HTMLInputElement>) { return <input {...p} className={cx(inputCls, p.className)} /> }

export function Toolbar({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4"><h2 className="m-0 mr-auto text-lg font-semibold basis-full sm:basis-auto">{title}</h2>{children}</div>
}

export function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3" onClick={onClose}>
    <div className="w-full max-w-[440px] max-h-[90vh] overflow-auto flex flex-col gap-2.5 bg-surface border border-line rounded-lg p-4" onClick={e => e.stopPropagation()}>{children}</div>
  </div>
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-[13px] [&_th]:px-2.5 [&_th]:py-2 [&_th]:text-xs [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-fg3 [&_th]:border-b [&_th]:border-line [&_td]:px-2.5 [&_td]:py-2 [&_td]:border-b [&_td]:border-line max-md:[&_th]:px-2 max-md:[&_td]:px-2 max-md:text-xs">{children}</table></div>
}
