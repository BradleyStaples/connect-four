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
  const buttonColor = (() => {
    if (gameHasStarted) return 'bg-gray-300';
    return opponentIsBot ? 'bg-blue-900' : 'bg-blue-400';
  })();

  return (
    <>
      <div className='mt-8 mb-4 text-center'>Set your opponent:</div>
      <div className='mb-8 flex w-full items-center space-x-4'>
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
            <button
              onClick={onReset}
              className={`text-bold h-8 w-16 cursor-pointer items-center rounded-lg bg-rose-500 text-center font-bold text-slate-200 shadow-md hover:bg-rose-600 hover:shadow-lg active:bg-rose-500 active:text-slate-50 active:shadow-xs active:inset-shadow-sm`}
            >
              Reset
            </button>
          )}
        </div>
      </div>
      <br />
    </>
  );
}
