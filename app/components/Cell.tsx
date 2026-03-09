import classNames from 'classnames';
import type {Status, Player, UpdateRows} from '../types';
import {Status as StatusValue} from '../types';
import {statusForPlayer} from '../utils/utils';

export default function Cell({
  row,
  col,
  status,
  updateRows,
  currentPlayer,
}: {
  row: number;
  col: number;
  status: Status;
  updateRows: (updates: UpdateRows) => void;
  currentPlayer: Player;
}) {
  const updateCell = () => {
    if (status === StatusValue.Open) {
      updateRows({row, col, status: statusForPlayer(currentPlayer)});
    }
  };

  const isP1 = status === StatusValue.PlayerOne;
  const isP2 = status === StatusValue.PlayerTwo;
  const isBot = status === StatusValue.Bot;

  const cellClasses = classNames({
    cell: true,
    'cell-ineligible': status === StatusValue.Ineligible,
    'cell-p1': isP1,
    'cell-p2': isP2,
    'cell-bot': isBot,
    'cell-open': status === StatusValue.Open,
  });
  const discClasses = classNames({
    disc: true,
    'disc-p1': isP1,
    'disc-p2': isP2,
    'disc-bot': isBot,
  });

  return (
    <div className='rounded-full bg-stone-50'>
      <div className={cellClasses}>
        <button onClick={updateCell} className={discClasses}>
          &nbsp;
        </button>
      </div>
    </div>
  );
}
