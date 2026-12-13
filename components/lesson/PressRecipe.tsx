import { Fragment } from 'react';
import type { ControlId } from '@/types/lesson';
import { KeyCap } from '@/components/mpc/KeyCap';
import { labelFor } from '@/components/mpc/key-alias';
import { pressOrder } from '@/components/mpc/MpcPanel';

/**
 * 一眼看懂的按法：「按住 SHIFT ＋ PAD 16」「PAD 1 → CHOP」。
 * 直接從 targets 推出來，所以 586 步全部自動有，不用另外寫字。
 * 順序與面板上按鍵輪流「按下去」的動畫一致。
 */
export function PressRecipe({
  targets,
  shift = false,
  tone = 'dark',
}: {
  targets: readonly ControlId[];
  shift?: boolean;
  tone?: 'dark' | 'light';
}) {
  const order = pressOrder(targets, shift);
  if (order.length === 0) return null;
  const sep = tone === 'dark' ? 'text-[#6B7178]' : 'text-muted';
  const rest = order.filter((t) => t !== 'shift');

  return (
    <p
      className={`press-recipe flex flex-wrap items-center gap-x-[6px] gap-y-1 text-[13px] font-semibold ${
        tone === 'dark' ? 'text-[#E7E5E0]' : 'text-ink'
      }`}
      aria-label="按法"
    >
      {shift && (
        <>
          <span className={sep}>按住</span>
          <KeyCap id="shift" label="SHIFT" />
          <span aria-hidden className="font-mono text-[11px] tracking-[.08em]">SHIFT</span>
          {rest.length > 0 && <span className={`${sep} text-[15px]`}>＋</span>}
        </>
      )}
      {rest.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <span className={sep}>→</span>}
          <KeyCap id={id} label={labelFor(id)} />
          <span aria-hidden className="font-mono text-[11px] tracking-[.08em]">{labelFor(id)}</span>
        </Fragment>
      ))}
    </p>
  );
}
