'use client';

import classNames from 'classnames';
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {Player} from '../types';
import {Player as PlayerValue} from '../types';
import {COL_MAX, ROW_MAX} from '../utils/utils';

const DROP_DURATION = 600;
const CELL_SIZE = 92;

interface DroppingDisc {
  row: number;
  col: number;
  player: Player;
}

interface Props {
  onDrop: ({row, col, player}: DroppingDisc) => void;
  isDropAllowed: (row: number, col: number) => boolean;
  currentPlayer: Player;
  setIsDisabled: (newState: boolean) => void;
}

interface HookReturn {
  startDropAnimation: (row: number, col: number) => void;
  dropAnimationOverlay: React.ReactNode;
}

export default function useDropAnimation({
  onDrop,
  isDropAllowed,
  currentPlayer,
  setIsDisabled,
}: Props): HookReturn {
  const [droppingDisc, setDroppingDisc] = useState<DroppingDisc | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onDropRef = useRef(onDrop);

  const getRowDelta = (row: number) => {
    return ROW_MAX - 1 - row;
  };

  useEffect(() => {
    onDropRef.current = onDrop;
  });

  const getDropDuration = useCallback((row: number) => {
    const base = DROP_DURATION;
    const fewerRows = getRowDelta(row);
    const perRowTiming = 100;
    return base - fewerRows * perRowTiming;
  }, []);

  const startDropAnimation = useCallback(
    (row: number, col: number) => {
      if (droppingDisc || !isDropAllowed(row, col)) return;
      const player = currentPlayer;
      setDroppingDisc({row, col, player});
      timeoutRef.current = setTimeout(() => {
        onDropRef.current({row, col, player});
        setDroppingDisc(null);
        setIsDisabled(false);
        timeoutRef.current = null;
      }, getDropDuration(row));
    },
    [
      droppingDisc,
      currentPlayer,
      isDropAllowed,
      getDropDuration,
      setIsDisabled,
    ],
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
        className='dropping-disc-frame pointer-events-none absolute inset-0 z-20 grid grid-cols-7 grid-rows-6 gap-4 p-4'
        aria-hidden
        style={
          {
            '--drop-height': `calc(100% - ${getRowDelta(droppingDisc.row) * CELL_SIZE}px)`,
          } as React.CSSProperties
        }
      >
        {Array.from({length: ROW_MAX}).map((_, rowIndex) =>
          Array.from({length: COL_MAX}).map((_, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className='dropping-disc-cell relative'
            >
              {rowIndex === 0 && colIndex === droppingDisc.col && (
                <div
                  className='dropping-disc-track pointer-events-none absolute inset-0 z-20'
                  style={
                    {
                      '--drop-y': `${droppingDisc.row * CELL_SIZE}px`,
                      '--drop-duration': `${(getDropDuration(droppingDisc.row) / 1000).toFixed(2)}s`,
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
  }, [droppingDisc, getDropDuration]);

  return {startDropAnimation, dropAnimationOverlay};
}
