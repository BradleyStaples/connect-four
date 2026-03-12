'use client';

import {useEffect, useMemo, useState} from 'react';
import Cell from './Cell';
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
  const {currentPlayer, updateTurn, opponents} = usePlayers();
  const updateRowsCallback = ({row, col, status}: UpdateRowsCallback) => {
    updateTurn();
    updateLastPlayedPosition({row, col});
  };
  const {rows, updateRows} = useRows({callback: updateRowsCallback});
  const {isWinningPlay} = useCounts({rows});
  const [hasWinner, setHasWinner] = useState(false);

  const {
    handleCellClick,
    isAnimating,
    dropAnimationOverlay,
    dropAnimationMask,
  } = useDropAnimation({
    onDrop: ({row, col, player}) =>
      updateRows({row, col, status: statusForPlayer(player)}),
    isDropAllowed: (row, col) =>
      !hasWinner && rows[row][col] === StatusValue.Open,
    currentPlayer,
  });

  const getPlayStatusMessage = () => {
    return (
      <>
        <div>Play mode: Player 1 vs {opponents.current}.</div>
        <div>
          The current turn is <strong>{currentPlayer}</strong>.
        </div>
      </>
    );
  };

  const [statusMessage, setStatusMessage] = useState(getPlayStatusMessage());

  // to do
  // * winning condition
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
      setStatusMessage(
        <span>
          <strong>{winningPlayer}</strong> is the winner!
        </span>,
      );
      setHasWinner(true);
    } else {
      setStatusMessage(getPlayStatusMessage());
    }
  }, [currentPlayer, lastPlayWon, opponents.current]);

  return (
    <>
      <div className='game-frame relative z-0'>
        <div className='inset-0 grid grid-cols-7 grid-rows-6 gap-6 p-6'>
          {rows.map((row, rowIndex) =>
            row.map((Status, colIndex) => (
              <Cell
                key={`cell-${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                status={Status}
                onCellClick={handleCellClick}
                disabled={hasWinner || isAnimating}
                currentPlayer={currentPlayer}
              />
            )),
          )}
        </div>
        {dropAnimationOverlay}
        {dropAnimationMask}
      </div>
      <footer>
        {statusMessage && <div className='my-8'>{statusMessage}</div>}
        {/* <button
          className='rounded-md bg-sky-500 p-2 px-6 text-lg text-white hover:bg-sky-300'
          onClick={toggleOponentType}
        >
          Make opponent {opponents.next.replace('vs ', '')}
        </button> */}
      </footer>
    </>
  );
}
