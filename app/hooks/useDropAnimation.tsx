'use client';

import classNames from 'classnames';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Player} from '../types';
import {Player as PlayerValue} from '../types';
import {COL_MAX, ROW_MAX} from '../utils/utils';

const DROP_DURATION = 10450; // needs to match game.css
const CELL_SIZE = 124; // 100px cell + 24px gap-6

interface DroppingDisc {
  row: number;
  col: number;
  player: Player;
}

interface Props {
  onDrop: ({row, col, player}: DroppingDisc) => void;
  isDropAllowed: (row: number, col: number) => boolean;
  currentPlayer: Player;
}

interface HookReturn {
  handleCellClick: (row: number, col: number) => void;
  isAnimating: boolean;
  dropAnimationOverlay: React.ReactNode;
  dropAnimationMask: React.ReactNode;
}

export default function useDropAnimation({
  onDrop,
  isDropAllowed,
  currentPlayer,
}: Props): HookReturn {
  const [droppingDisc, setDroppingDisc] = useState<DroppingDisc | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDropRef = useRef(onDrop);
  onDropRef.current = onDrop;

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      if (droppingDisc || !isDropAllowed(row, col)) return;
      const player = currentPlayer;
      setDroppingDisc({row, col, player});
      timeoutRef.current = setTimeout(() => {
        onDropRef.current({row, col, player});
        setDroppingDisc(null);
        timeoutRef.current = null;
      }, DROP_DURATION);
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
        className='dropping-disc-frame pointer-events-none absolute inset-0 z-10 grid grid-cols-7 grid-rows-6 gap-6 p-6'
        aria-hidden
      >
        {Array.from({length: ROW_MAX}).map((_, rowIndex) =>
          Array.from({length: COL_MAX}).map((_, colIndex) => (
            <div key={`${rowIndex}-${colIndex}`} className='relative'>
              {rowIndex === 0 && colIndex === droppingDisc.col && (
                <div
                  className='dropping-disc-track pointer-events-none absolute inset-0 z-10'
                  style={
                    {
                      '--drop-y': `${droppingDisc.row * CELL_SIZE}px`,
                    } as React.CSSProperties
                  }
                >
                  <div
                    className={classNames({
                      'dropping-disc': true,
                      absolute: true,
                      'z-10': true,
                      'disc-p1': droppingDisc.player === PlayerValue.PlayerOne,
                      'disc-p2': droppingDisc.player === PlayerValue.PlayerTwo,
                      'disc-bot': droppingDisc.player === PlayerValue.Bot,
                    })}
                  />
                </div>
              )}
            </div>
          )),
        )}
      </div>
    );
  }, [droppingDisc]);

  const dropAnimationMask = useMemo(() => {
    return (
      <div className='game-frame-mask pointer-events-none absolute inset-0 z-10'>
        <div className='relative z-10 grid grid-cols-7 grid-rows-6 gap-6 p-6'>
          {Array.from({length: ROW_MAX}).map((_, rowIndex) =>
            Array.from({length: COL_MAX}).map((_, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className='mask-cell relative z-20'
              >
                <div className='mask-cell-hole relative z-20' />
              </div>
            )),
          )}
        </div>
      </div>
    );
  }, []);

  return {
    handleCellClick,
    isAnimating: droppingDisc !== null,
    dropAnimationOverlay,
    dropAnimationMask,
  };
}
