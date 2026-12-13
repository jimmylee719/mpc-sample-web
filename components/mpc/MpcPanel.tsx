import type React from 'react';
import type { ControlId, PadId, ScreenState } from '@/types/lesson';
import { PAD_NUMBERS } from '@/types/lesson';
import type { PanelLayout } from './panel-layout';
import { FRONT_PANEL, REAR_PANEL, needsRearView } from './panel-layout';
import { MpcScreen } from './MpcScreen';
import { renderShape } from './render-shape';

/**
 * ★核心元件。面板全部由 panel-layout.ts 的資料畫出來，
 * 這個檔案本身沒有任何座標 —— 改面板只改 layout，不改這裡。
 *
 * 所有狀態靠 CSS class 切換，不用 JS 動畫。
 */
export interface MpcPanelProps {
  /** 要高亮的控制項。含 r_ 前綴時自動切換到背板 */
  targets?: ControlId[];
  /** 按住 SHIFT：SHIFT 鍵轉紅，全面板紅色第二功能字同步亮起 */
  shift?: boolean;
  screen?: ScreenState;
  view?: 'auto' | 'front' | 'rear';
  /**
   * 依按的先後順序，讓目標按鍵輪流「按下去」一次（純 CSS，延遲由 --i／--n 決定）。
   * SHIFT 永遠排第一個。只有一個目標時不做，脈動光暈就夠了。
   */
  sequence?: boolean;
  /** 模擬器用：給了就讓每個控制項可以點 */
  onControl?: (id: ControlId, e: React.PointerEvent | React.KeyboardEvent) => void;
  /** 模擬器用：自己畫螢幕內容（座標用 panel-layout 的 SCREEN） */
  screenNode?: React.ReactNode;
  /** 模擬器用：目前被按住或點亮的控制項（例如正在播放的 pad） */
  lit?: ReadonlySet<string>;
  /** 模擬器用：旋鈕指針角度（度，-135 到 135，0 = 正上方） */
  knobAngles?: Partial<Record<string, number>>;
}

/** 按法的先後順序：SHIFT 先按住，其餘照 targets 寫的順序，16 顆 pad 算同一下 */
export function pressOrder(targets: readonly ControlId[], shift: boolean): ControlId[] {
  const out: ControlId[] = [];
  if (shift) out.push('shift');
  for (const t of targets) if (!out.includes(t)) out.push(t);
  return out;
}

export function MpcPanel({
  targets = [],
  shift = false,
  screen,
  view = 'auto',
  sequence = false,
  onControl,
  lit,
  screenNode,
  knobAngles,
}: MpcPanelProps) {
  const isRear = view === 'rear' || (view === 'auto' && needsRearView(targets));
  const layout: PanelLayout = isRear ? REAR_PANEL : FRONT_PANEL;

  // 'pads' 是虛擬 ID，展開成 16 顆
  const hot = new Set<string>();
  for (const t of targets) {
    if (t === 'pads') {
      for (const n of PAD_NUMBERS) hot.add(`p${n}` as PadId);
    } else {
      hot.add(t);
    }
  }

  // 按的順序：SHIFT 不參與「按一下」的動畫（它是一直按住的），其他依序輪流
  const order = pressOrder(targets, shift).filter((t) => t !== 'shift');
  const seqIndex = new Map<string, number>();
  if (sequence && order.length >= 2) {
    order.forEach((t, i) => {
      if (t === 'pads') for (const n of PAD_NUMBERS) seqIndex.set(`p${n}`, i);
      else seqIndex.set(t, i);
    });
  }

  return (
    <svg
      viewBox={layout.viewBox}
      className={`block h-auto w-full${shift ? ' shift-on' : ''}`}
      role="img"
      aria-label={isRear ? '取樣機背板' : '取樣機上面板'}
    >
      {layout.chrome.map((s, i) => renderShape(s, `chrome-${i}`))}

      {!isRear && (screenNode ?? <MpcScreen screen={screen} />)}

      {layout.controls.map((c) => {
        const classes = ['ctl'];
        if (hot.has(c.id)) classes.push('hot');
        if (shift && c.id === 'shift') classes.push('held');
        if (lit?.has(c.id)) classes.push('lit');
        const si = seqIndex.get(c.id);
        if (si !== undefined) classes.push('seq');
        if (onControl) classes.push('tappable');
        const style =
          si !== undefined
            ? ({ '--i': si, '--n': order.length } as React.CSSProperties)
            : undefined;
        return (
          <g
            key={c.id}
            id={`c-${c.id}`}
            className={classes.join(' ')}
            style={style}
            {...(onControl
              ? {
                  role: 'button',
                  tabIndex: 0,
                  'aria-label': c.id,
                  onPointerDown: (e: React.PointerEvent) => {
                    e.preventDefault();
                    onControl(c.id, e);
                  },
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onControl(c.id, e);
                    }
                  },
                }
              : {})}
          >
            {renderShape(c.halo, `${c.id}-halo`)}
            {knobAngles?.[c.id] !== undefined && c.halo.s === 'circle' ? (
              <>
                <g transform={`rotate(${knobAngles[c.id]} ${c.halo.cx} ${c.halo.cy})`}>
                  {c.parts.filter((p) => p.s !== 'text').map((p, i) => renderShape(p, `${c.id}-r${i}`))}
                </g>
                {c.parts.filter((p) => p.s === 'text').map((p, i) => renderShape(p, `${c.id}-t${i}`))}
              </>
            ) : (
              c.parts.map((p, i) => renderShape(p, `${c.id}-${i}`))
            )}
          </g>
        );
      })}
    </svg>
  );
}
