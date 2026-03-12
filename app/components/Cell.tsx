import classNames from 'classnames';
import type {Status, Player} from '../types';
import {Status as StatusValue} from '../types';

export default function Cell({
  row,
  col,
  status,
  onCellClick,
  disabled,
  currentPlayer,
}: {
  row: number;
  col: number;
  status: Status;
  onCellClick: (row: number, col: number) => void;
  disabled: boolean;
  currentPlayer: Player;
}) {
  const updateCell = () => {
    if (disabled) return;
    if (status === StatusValue.Open) {
      onCellClick(row, col);
    }
  };

  const isP1 = status === StatusValue.PlayerOne;
  const isP2 = status === StatusValue.PlayerTwo;
  const isBot = status === StatusValue.Bot;

  const cellClasses = classNames({
    cell: true,
    'cell-ineligible': disabled || status === StatusValue.Ineligible,
    'cell-p1': isP1,
    'cell-p2': isP2,
    'cell-bot': isBot,
    'cell-open': !disabled && status === StatusValue.Open,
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
