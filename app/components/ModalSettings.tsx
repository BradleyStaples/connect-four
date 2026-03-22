import 'react-responsive-modal/styles.css';
import classNames from 'classnames';
import {useState} from 'react';
import {Modal} from 'react-responsive-modal';
import {type Player, Player as PlayerValue} from '../types';

interface Props {
  opponents: {current: Player; next: Player};
  toggleOponentType: () => void;
}

export default function ModalSettings({opponents, toggleOponentType}: Props) {
  const [open, setOpen] = useState(false);
  const isBot = opponents.current === PlayerValue.Bot;

  return (
    <>
      <div className='absolute top-4 right-0'>
        <button
          className='cursor-pointer rounded-md bg-sky-500 p-2 px-6 text-lg text-white hover:bg-sky-300'
          onClick={() => setOpen(true)}
        >
          Settings
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} center>
        <div className='mt-8 mb-4 text-center'>Set your opponent:</div>

        <div className='mb-8 flex w-full items-center space-x-4'>
          <span className='text-sm font-medium'>{PlayerValue.PlayerTwo}</span>
          <button
            onClick={toggleOponentType}
            className={`relative inline-flex h-8 w-16 items-center rounded-full transition-colors ${
              isBot ? 'bg-blue-900' : 'bg-blue-400'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                isBot ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
          <span className='text-sm font-medium'>{PlayerValue.Bot}</span>
        </div>

        {opponents.current === PlayerValue.Bot && (
          <p>Change Computer Difficulty Here</p>
        )}
        <br />
      </Modal>
    </>
  );
}
