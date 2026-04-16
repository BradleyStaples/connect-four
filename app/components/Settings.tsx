import {Player} from '../types';

interface Props {
  opponentIsBot: boolean;
  toggleOponentType: () => void;
  gameHasStarted: boolean;
}

export default function Settings({
  opponentIsBot,
  toggleOponentType,
  gameHasStarted,
}: Props) {
  const buttonColor = (() => {
    if (gameHasStarted) return 'bg-gray-300';
    return opponentIsBot ? 'bg-blue-900' : 'bg-blue-400';
  })();
  return (
    <>
      <div className='mt-8 mb-4 text-center'>Set your opponent:</div>
      <div className='mb-8 flex w-full items-center space-x-4'>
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
      {opponentIsBot && <p>Change Computer Difficulty Here</p>}
      <br />
    </>
  );
}
