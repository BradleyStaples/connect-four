import {type ReactNode, useState} from 'react';
import {SpinnerRoundFilled, SpinnerDotted} from 'spinners-react';
import type {Position, Rows, Player} from '../types';
import {Status, Player as PlayerValue} from '../types';
import useCounts from './useCounts';

interface Props {
  rows: Rows;
  currentPlayer: Player;
  opponentIsBot: boolean;
}

interface Return {
  getNextMove: () => Position | undefined;
  pauseToThink: (callback: () => void) => void;
  thinkingOverlay: ReactNode | null;
}

export default function useBot({
  rows,
  currentPlayer,
  opponentIsBot,
}: Props): Return {
  const [isThinking, setIsThinking] = useState(false);
  const {countsForPlayer, isWinningPlay} = useCounts({rows});

  const getNextMove = () => {
    if (opponentIsBot === false || currentPlayer !== PlayerValue.Bot) {
      return undefined;
    }

    // todo: simplistic for now: find first open
    const indexLookup = [5, 4, 3, 2, 1, 0];
    const rowsReversed = rows.slice().reverse();
    let firstOpenPosition: Position | undefined = undefined;
    rowsReversed.find((row, rowIndex) => {
      const col = row.findIndex((col) => col === Status.Open);
      if (col >= 0) {
        firstOpenPosition = {row: indexLookup[rowIndex], col};
        return true;
      }
      return false;
    });

    if (firstOpenPosition) {
      const counts = countsForPlayer({
        currentPlayer,
        initialCountPosition: firstOpenPosition,
      });
    }

    return firstOpenPosition;
  };

  const pauseToThink = (callback: () => void) => {
    setIsThinking(true);
    const thinkingVariance = Math.round(Math.random() * 150);
    const varianceDirection = Math.random() < 0.5 ? -1 : 1;
    const thinkingTime = 1500 + varianceDirection * thinkingVariance;

    setTimeout(() => {
      callback();
      setIsThinking(false);
    }, thinkingTime);
  };

  const thinkingOverlay = (() => {
    if (!isThinking) return null;

    return (
      <div
        className='thinking-frame pointer-events-none absolute inset-0 z-20 grid grid-cols-7 grid-rows-6 gap-4 p-4'
        aria-hidden
      >
        <div className='thinking-spinner absolute inset-0'>
          {/* <SpinnerRoundFilled
            size={250}
            thickness={120}
            speed={150}
            color='rgba(253, 253, 0, 0.9)'
          /> */}
          <SpinnerDotted
            size={250}
            thickness={120}
            speed={150}
            color='rgba(253, 253, 0, 0.9)'
          />
        </div>
      </div>
    );
  })();

  return {getNextMove, pauseToThink, thinkingOverlay};
}
