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
}

  // put the below back in Game.tsx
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


export default function useBot({
  rows,
  currentPlayer,
  opponentIsBot,
}: Props): Return {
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
      console.log('useBots > getNextMove()');
    }

    return firstOpenPosition;
  };

  return {getNextMove};
}
