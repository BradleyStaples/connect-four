'use client';

import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Player} from '../types';
import {Player as PlayerValue} from '../types';
import {COL_MAX, ROW_MAX} from '../utils/utils';

export const DROP_DURATION_MS = 450;
export const ROW_HEIGHT_PX = 124; /* 100px cell + 24px gap-6 */

export interface DroppingDisc {
  row: number;
  col: number;
  player: Player;
}

interface UseDropAnimationProps {
  onDrop: ({row, col, player}: DroppingDisc) => void;
  isDropAllowed: (row: number, col: number) => boolean;
  currentPlayer: Player;
}

interface UseDropAnimationReturn {
  droppingDisc: DroppingDisc | null;
  handleCellClick: (row: number, col: number) => void;
  isAnimating: boolean;
  rowHeightPx: number;
  dropAnimationOverlay: React.ReactNode;
}

export default function useDropAnimationHook({
  onDrop,
  isDropAllowed,
  currentPlayer,
}: UseDropAnimationProps): UseDropAnimationReturn {
  const [droppingDisc, setDroppingDisc] = useState<DroppingDisc | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (droppingDisc) return;
      if (!isDropAllowed(row, col)) return;
      const player = currentPlayer;
      setDroppingDisc({row, col, player});
      timeoutRef.current = setTimeout(() => {
        onDropRef.current({row, col, player});
        setDroppingDisc(null);
        timeoutRef.current = null;
      }, DROP_DURATION_MS);
    },
    [droppingDisc, currentPlayer, isDropAllowed],
  );

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const dropAnimationOverlay = useMemo(() => {
    if (!droppingDisc) return null;

    return (
      <div
        className='pointer-events-none absolute inset-0 grid grid-cols-7 grid-rows-6 gap-6 p-6'
        aria-hidden
      >
        {Array.from({length: ROW_MAX}).map((_, rowIndex) =>
          Array.from({length: COL_MAX}).map((_, colIndex) => (
            <div key={`${rowIndex}-${colIndex}`} className='relative'>
              {rowIndex === 0 && colIndex === droppingDisc.col && (
                <div
                  className='falling-disc-track'
                  style={
                    {
                      '--drop-y': `${droppingDisc.row * ROW_HEIGHT_PX}px`,
                    } as React.CSSProperties
                  }
                >
                  <div
                    className={`falling-disc ${
                      droppingDisc.player === PlayerValue.PlayerOne
                        ? 'disc-p1'
                        : 'disc-p2'
                    }`}
                  />
                </div>
              )}
            </div>
          )),
        )}
      </div>
    );
  }, [droppingDisc]);

  return {
    droppingDisc,
    handleCellClick,
    isAnimating: droppingDisc !== null,
    rowHeightPx: ROW_HEIGHT_PX,
    dropAnimationOverlay,
  };
}
