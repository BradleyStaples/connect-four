'use client';

import {type ReactNode, useEffect, useMemo, useState} from 'react';
import classNames from 'classnames';
import Cell from './Cell';
import ModalSettings from './ModalSettings';
import useRows, {type UpdateRowsCallback} from '../hooks/useRows';
import useBot from '../hooks/useBot';
import usePlayers from '../hooks/usePlayers';
import useCounts from '../hooks/useCounts';
import usePosition from '../hooks/usePosition';
import useDropAnimation from '../hooks/useDropAnimation';
import {Status, Player} from '../types';
import {
  playerFromStatus,
  statusIsPlayer,
  statusForPlayer,
} from '../utils/utils';

export default function Game() {
  const {getLastPlayedPosition, valueIsPosition, updateLastPlayedPosition} =
    usePosition();
  const {currentPlayer, updateTurn, opponentIsBot, toggleOponentType} =
    usePlayers();
  const updateRowsCallback = ({row, col}: UpdateRowsCallback) => {
    updateTurn();
    updateLastPlayedPosition({row, col});
  };
  const {rows, updateRows} = useRows({callback: updateRowsCallback});
  const {countsForPlayer, isWinningPlay, isBoardFull} = useCounts({rows});
  const {getNextMove, pauseToThink, thinkingOverlay} = useBot({
    rows,
    currentPlayer,
    opponentIsBot,
  });
  const [gameIsOver, setGameIsOver] = useState(false);
  const [winMessage, setWinMessage] = useState<ReactNode | null>(null);
  const {startDropAnimation, isAnimating, dropAnimationOverlay} =
    useDropAnimation({
      onDrop: ({row, col, player}) =>
        updateRows({row, col, status: statusForPlayer(player)}),
      isDropAllowed: (row, col) =>
        !gameIsOver && rows[row][col] === Status.Open,
      currentPlayer,
    });

  /*
  to do
    * handle board full condition
      * bug: when first cell of top row is clicked, rest become ineligible ??
    * handle when win is impossible ?
    * real bot strategy
    * new game / setup modal
      * Bot difficulty dropdown = random % of mistakes
    * reset button
    * game frame feet at bottom to look like real version
  */

  const lastPlayedPosition = getLastPlayedPosition();

  const {lastPlayWon, winningPlayer} = useMemo(() => {
    const positionIsValid = valueIsPosition(lastPlayedPosition);
    const status = positionIsValid
      ? rows[lastPlayedPosition.row][lastPlayedPosition.col]
      : Status.Ineligible;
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
    if (!opponentIsBot || currentPlayer !== Player.Bot) return;

    const nextMove = getNextMove();
    if (!nextMove) {
      console.error('error, no Bot move!');
      return;
    }
    pauseToThink(() => {
      startDropAnimation(nextMove.row, nextMove.col);
    });
  }, [opponentIsBot, currentPlayer]);

  useEffect(() => {
    if (lastPlayWon) {
      setWinMessage(
        <span>
          <strong>{winningPlayer}</strong> is the winner!
        </span>,
      );
      setGameIsOver(true);
    } else if (isBoardFull) {
      setWinMessage(
        <span>
          <strong>TIE!</strong> The board is full, no one wins.
        </span>,
      );
      setGameIsOver(true);
    }
  }, [lastPlayWon, isBoardFull]);

  const playerDisplay = useMemo(() => {
    const playerColorClass = classNames({
      'mx-2': true,
      'player-color': true,
      'player-color-p1': currentPlayer === Player.PlayerOne,
      'player-color-p2': currentPlayer === Player.PlayerTwo,
      'player-color-bot': currentPlayer === Player.Bot,
    });

    return (
      <div className='player-banner flex w-full flex-col items-start gap-6 rounded-t-xl sm:items-center'>
        <p className='w-full p-4 text-left sm:text-center'>
          Current Player: <strong>{currentPlayer}</strong>
          <span className={playerColorClass}></span>
        </p>
      </div>
    );
  }, [currentPlayer]);

  return (
    <>
      {winMessage && <div className='my-8'>{winMessage}</div>}
      {playerDisplay}
      <ModalSettings
        opponentIsBot={opponentIsBot}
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
                disabled={gameIsOver || isAnimating}
                currentPlayer={currentPlayer}
              />
            )),
          )}
        </div>
        {thinkingOverlay}
        {dropAnimationOverlay}
      </div>
    </>
  );
}
