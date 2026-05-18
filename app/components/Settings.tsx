import {useRef} from 'react';
import {Player} from '../types';

interface Props {
  opponentIsBot: boolean;
  toggleOponentType: () => void;
  gameHasStarted: boolean;
  onReset: () => void;
}

export default function Settings({
  opponentIsBot,
  toggleOponentType,
  gameHasStarted,
  onReset,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonColor = (() => {
    if (gameHasStarted) return 'bg-gray-300';
    return opponentIsBot ? 'bg-blue-900' : 'bg-blue-400';
  })();

  const openDialog = () => {
    dialogRef.current?.showModal();
  };
  const closeDialog = () => {
    dialogRef.current?.close();
  };
  const handleReset = () => {
    onReset();
  };

  return (
    <div className='w-full px-4'>
      <div className='ml-8'>Set your opponent:</div>
      <div className='flex w-full items-center space-x-4 p-4'>
        <div className='flex-1'>
          <span className='text-sm font-medium'>{Player.PlayerTwo}</span>
          <button
            disabled={gameHasStarted}
            onClick={toggleOponentType}
            className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${buttonColor}`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                opponentIsBot ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
          <span className='text-sm font-medium'>{Player.Bot}</span>
        </div>
        <div className='w-24 flex-none'>
          {gameHasStarted && (
            <>
              <button
                onClick={openDialog}
                className={`text-bold h-8 w-16 cursor-pointer items-center rounded-lg bg-rose-300 text-center font-bold text-slate-200 shadow-md hover:bg-rose-600 hover:shadow-lg active:bg-rose-500 active:text-slate-50 active:shadow-xs active:inset-shadow-sm`}
              >
                Reset
              </button>
              <dialog ref={dialogRef}>
                <div className='p-6 pb-0'>
                  <div className='pb-2 font-bold text-slate-950'>
                    Reset the game?
                  </div>
                </div>
                <div className='p-6 pt-3 text-sm text-slate-700'>
                  This action cannot be undone, you will lose all of your game
                  progress.
                </div>
                <div className='flex w-full flex-row justify-end gap-3 border-1 border-gray-200 p-6 pt-3 pb-3'>
                  <button
                    className={`text-bold h-8 w-16 cursor-pointer items-center rounded-lg bg-gray-200 text-center font-bold text-slate-950 shadow-md hover:bg-gray-300 hover:shadow-lg active:bg-gray-300 active:text-gray-950 active:shadow-xs active:inset-shadow-sm`}
                    onClick={closeDialog}
                  >
                    Cancel
                  </button>
                  <button
                    className={`text-bold h-8 w-16 cursor-pointer items-center rounded-lg bg-rose-500 text-center font-bold text-slate-200 shadow-md hover:bg-rose-600 hover:shadow-lg active:bg-rose-500 active:text-slate-50 active:shadow-xs active:inset-shadow-sm`}
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                </div>
              </dialog>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
