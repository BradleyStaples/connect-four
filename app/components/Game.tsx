'use client';

import {type ReactNode, useEffect, useMemo, useState} from 'react';
import classNames from 'classnames';
import Cell from './Cell';
import Settings from './Settings';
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
  const {
    currentPlayer,
    updateTurn,
    opponentIsBot,
    toggleOponentType,
    resetTurnOrder,
  } = usePlayers();
  const updateRowsCallback = ({row, col}: UpdateRowsCallback) => {
    updateTurn();
    updateLastPlayedPosition({row, col});
  };
  const {rows, updateRows, resetRows} = useRows({callback: updateRowsCallback});
  const {isWinningPlay, isBoardFull} = useCounts({rows});
  const {getNextMove, pauseToThink, thinkingOverlay} = useBot({
    rows,
    currentPlayer,
    opponentIsBot,
  });
  const [gameHasStarted, setGameHasStarted] = useState(false);
  const [gameIsOver, setGameIsOver] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [winMessage, setWinMessage] = useState<ReactNode>(null);
  const {startDropAnimation, dropAnimationOverlay} = useDropAnimation({
    onDrop: ({row, col, player}) =>
      updateRows({row, col, status: statusForPlayer(player)}),
    isDropAllowed: (row, col) => !gameIsOver && rows[row][col] === Status.Open,
    currentPlayer,
    setIsDisabled,
  });

  /*
  to do
    * testing
    * dark mode
    * tidy up design (opponent toggle vertical align, bottom in general)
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
  }, [lastPlayedPosition, valueIsPosition, isWinningPlay, rows]);

  useEffect(() => {
    if (gameIsOver || !opponentIsBot || currentPlayer !== Player.Bot) return;

    const nextMove = getNextMove();
    if (!nextMove) {
      console.error('error, no Bot move!');
      return;
    }
    pauseToThink(() => {
      startDropAnimation(nextMove.row, nextMove.col);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opponentIsBot, currentPlayer]);

  if (!gameIsOver && lastPlayWon) {
    setWinMessage(
      <span>
        <strong>{winningPlayer}</strong> is the winner!
      </span>,
    );
    setGameIsOver(true);
  } else if (!gameIsOver && isBoardFull) {
    setWinMessage(
      <span>
        <strong>TIE!</strong> The board is full, no one wins.
      </span>,
    );
    setGameIsOver(true);
  }

  const playerDisplay = useMemo(() => {
    const contents =
      winMessage != null ? (
        winMessage
      ) : (
        <>
          Current Player: <strong>{currentPlayer}</strong>
          <span
            className={classNames({
              'mx-2': true,
              'player-color': true,
              'player-color-p1': currentPlayer === Player.PlayerOne,
              'player-color-p2': currentPlayer === Player.PlayerTwo,
              'player-color-bot': currentPlayer === Player.Bot,
            })}
          ></span>
        </>
      );

    return (
      <div className='player-banner flex w-full flex-col items-start gap-6 rounded-t-xl sm:items-center'>
        <p className='w-full p-4 text-left sm:text-center'>{contents}</p>
      </div>
    );
  }, [currentPlayer, winMessage]);

  const handleCellClick = (row: number, col: number) => {
    setIsDisabled(true);
    setGameHasStarted(true);
    startDropAnimation(row, col);
  };

  const handleReset = () => {
    resetRows();
    resetTurnOrder();
    setGameHasStarted(false);
    setIsDisabled(false);
    setGameIsOver(false);
    setWinMessage(null);
  };

  return (
    <>
      {playerDisplay}
      <div className='game-frame relative z-10'>
        <div className='grid grid-cols-7 grid-rows-6 gap-4 p-4'>
          {rows.map((row, rowIndex) =>
            row.map((Status, colIndex) => (
              <Cell
                key={`cell-${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                status={Status}
                onCellClick={handleCellClick}
                disabled={
                  gameIsOver || isDisabled || currentPlayer === Player.Bot
                }
              />
            )),
          )}
        </div>
        {thinkingOverlay}
        {dropAnimationOverlay}
      </div>
      <div className='game-feet relative mx-auto flex'>
        <div className='game-foot-left absolute'></div>
        <div className='game-foot-right absolute'></div>
      </div>
      <Settings
        opponentIsBot={opponentIsBot}
        toggleOponentType={toggleOponentType}
        gameHasStarted={gameHasStarted}
        onReset={handleReset}
      />
    </>
  );
}
