'use client';

import {useEffect, useMemo, useState} from 'react';
import Cell from './Cell';
// import useBot from '../hooks/useBot';
import useRows, {type UpdateRowsCallback} from '../hooks/useRows';
import usePlayers from '../hooks/usePlayers';
import useCounts from '../hooks/useCounts';
import usePosition from '../hooks/usePosition';
import {
  /* Player,  */ Status as StatusValue /* , type Status */,
} from '../types';
import {playerFromStatus, statusIsPlayer} from '../utils/utils';

export default function Game() {
  const {getLastPlayedPosition, valueIsPosition, updateLastPlayedPosition} =
    usePosition();
  const {
    currentPlayer,
    // opponentIsBot,
    updateTurn,
    // toggleOponentType,
    opponents,
  } = usePlayers();
  const updateRowsCallback = ({row, col, status}: UpdateRowsCallback) => {
    console.log('Game > updateRowsCallback');
    updateTurn();
    updateLastPlayedPosition({row, col});
  };
  const {rows, updateRows} = useRows({callback: updateRowsCallback});
  const {isWinningPlay} = useCounts({rows});
  // const {getNextMove} = useBot({rows, currentPlayer, opponentIsBot});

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

  // useEffect(() => {
  //   if (!opponentIsBot || currentPlayer !== Player.Bot) return;

  //   // to do: do fake delay here or something
  //   const nextMove = getNextMove();
  //   console.log('Game > Bot turn', {nextMove});
  //   if (!nextMove) {
  //     console.error('error, no Bot move!');
  //     return;
  //   }
  //   updateRows({row: nextMove.row, col: nextMove.col, status: StatusValue.Bot});
  //   updateTurn();
  // });

  const lastPlayedPosition = getLastPlayedPosition();

  const {lastPlayWon, winningPlayer} = useMemo(() => {
    const positionIsValid = valueIsPosition(lastPlayedPosition);
    const status = positionIsValid
      ? rows[lastPlayedPosition.col][lastPlayedPosition.col]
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
    console.log('Game > useMemo for lastPlayWon + winningPlayer');
    return {lastPlayWon, winningPlayer};
  }, [lastPlayedPosition]);

  useEffect(() => {
    console.log('Game > useEffect for status message');
    if (lastPlayWon) {
      setStatusMessage(
        <span>
          <strong>{winningPlayer}</strong> is the winner!
        </span>,
      );
    } else {
      setStatusMessage(getPlayStatusMessage());
    }
  }, [currentPlayer, lastPlayWon, opponents.current]);

  return (
    <>
      <div className='game-frame grid grid-cols-7 grid-rows-6 gap-6 p-6'>
        {rows.map((row, rowIndex) =>
          row.map((Status, colIndex) => {
            return (
              <Cell
                key={`cell-${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                status={Status}
                updateRows={updateRows}
                currentPlayer={currentPlayer}
              />
            );
          }),
        )}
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
