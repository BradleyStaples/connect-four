'use client';

import {type ReactNode, useEffect, useMemo, useState} from 'react';
import Cell from './Cell';
import ModalSettings from './ModalSettings';
import useRows, {type UpdateRowsCallback} from '../hooks/useRows';
import usePlayers from '../hooks/usePlayers';
import useCounts from '../hooks/useCounts';
import usePosition from '../hooks/usePosition';
import useDropAnimation from '../hooks/useDropAnimation';
import {Status as StatusValue} from '../types';
import {
  playerFromStatus,
  statusIsPlayer,
  statusForPlayer,
} from '../utils/utils';

export default function Game() {
  const {getLastPlayedPosition, valueIsPosition, updateLastPlayedPosition} =
    usePosition();
  const {currentPlayer, updateTurn, opponents, toggleOponentType} =
    usePlayers();
  const updateRowsCallback = ({row, col}: UpdateRowsCallback) => {
    updateTurn();
    updateLastPlayedPosition({row, col});
  };
  const {rows, updateRows} = useRows({callback: updateRowsCallback});
  const {isWinningPlay} = useCounts({rows});
  const [hasWinner, setHasWinner] = useState(false);

  const {startDropAnimation, isAnimating, dropAnimationOverlay} =
    useDropAnimation({
      onDrop: ({row, col, player}) =>
        updateRows({row, col, status: statusForPlayer(player)}),
      isDropAllowed: (row, col) =>
        !hasWinner && rows[row][col] === StatusValue.Open,
      currentPlayer,
    });

  const [winMessage, setWinMessage] = useState<ReactNode | null>(null);

  // to do
  // * bosrd full condition
  // * new game / setup modal
  //    - pill to toggle between Bot / Player 2
  //    - Bot difficulty dropdown = random % of mistakes

  const lastPlayedPosition = getLastPlayedPosition();

  const {lastPlayWon, winningPlayer} = useMemo(() => {
    const positionIsValid = valueIsPosition(lastPlayedPosition);
    const status = positionIsValid
      ? rows[lastPlayedPosition.row][lastPlayedPosition.col]
      : StatusValue.Ineligible;
    const winningPlayer = statusIsPlayer(status)
      ? playerFromStatus(status)
      : undefined;
    const lastPlayWon =
      positionIsValid && winningPlayer
        ? isWinningPlay({
            currentPlayer: winningPlayer,
            initialCountPosition: lastPlayedPosition,
          })
        : false;
    return {lastPlayWon, winningPlayer};
  }, [lastPlayedPosition]);

  useEffect(() => {
    if (lastPlayWon) {
      setWinMessage(
        <span>
          <strong>{winningPlayer}</strong> is the winner!
        </span>,
      );
      setHasWinner(true);
    }
  }, [currentPlayer, lastPlayWon, opponents.current]);

  return (
    <>
      {winMessage && <div className='my-8'>{winMessage}</div>}
      <ModalSettings
        opponents={opponents}
        toggleOponentType={toggleOponentType}
      />
      <div className='game-frame relative z-10'>
        <div className='grid grid-cols-7 grid-rows-6 gap-4 p-4'>
          {rows.map((row, rowIndex) =>
            row.map((Status, colIndex) => (
              <Cell
                key={`cell-${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                status={Status}
                onCellClick={startDropAnimation}
                disabled={hasWinner || isAnimating}
                currentPlayer={currentPlayer}
              />
            )),
          )}
        </div>
        {dropAnimationOverlay}
      </div>
    </>
  );
}
