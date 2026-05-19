import {render, screen, fireEvent, act, within} from '@testing-library/react';
import Game from '../Game';
import {Player} from '../../types';
import {COL_MAX, ROW_MAX} from '../../utils/utils';

jest.mock('spinners-react', () => ({
  SpinnerDotted: () => <div data-testid="spinner-dotted" />,
}));

const useCountsActual =
  jest.requireActual<typeof import('../../hooks/useCounts')>(
    '../../hooks/useCounts',
  );

jest.mock('../../hooks/useCounts', () => ({
  __esModule: true,
  default: jest.fn((props: {rows: unknown}) =>
    useCountsActual.default(
      props as Parameters<typeof useCountsActual.default>[0],
    ),
  ),
}));

import useCounts from '../../hooks/useCounts';

const mockedUseCounts = jest.mocked(useCounts);

const DROP_DURATION = 600;

function getDropDuration(row: number) {
  const fewerRows = ROW_MAX - 1 - row;
  return DROP_DURATION - fewerRows * 100;
}

function getBotThinkDuration() {
  return 1575;
}

describe('Game', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = jest.fn(function (
      this: HTMLDialogElement,
    ) {
      this.setAttribute('open', '');
    });
    HTMLDialogElement.prototype.close = jest.fn(function (
      this: HTMLDialogElement,
    ) {
      this.removeAttribute('open');
    });
  });

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
    mockedUseCounts.mockImplementation((props) => useCountsActual.default(props));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    mockedUseCounts.mockImplementation((props) => useCountsActual.default(props));
  });

  function getCellButton(container: HTMLElement, row: number, col: number) {
    const cells = container.querySelectorAll('.cell');
    return cells[row * COL_MAX + col]!.querySelector('button')!;
  }

  function getOpponentToggle(container: HTMLElement) {
    return container.querySelector(
      'button.relative.inline-flex.h-8.w-16',
    ) as HTMLButtonElement;
  }

  function advanceDrop(row: number) {
    act(() => {
      jest.advanceTimersByTime(getDropDuration(row));
    });
  }

  function advanceBotTurn() {
    act(() => {
      jest.advanceTimersByTime(getBotThinkDuration());
    });
    act(() => {
      jest.advanceTimersByTime(getDropDuration(5));
    });
  }

  function playMove(container: HTMLElement, row: number, col: number) {
    fireEvent.click(getCellButton(container, row, col));
    advanceDrop(row);
  }

  function getPlayerBanner() {
    return screen.getByText(/Current Player:/).closest('.player-banner') as HTMLElement;
  }

  function expectCurrentPlayer(player: Player) {
    expect(within(getPlayerBanner()).getByRole('strong')).toHaveTextContent(
      player,
    );
  }

  it('renders the board, settings, and initial player banner', () => {
    const {container} = render(<Game />);

    expect(screen.getByText('Set your opponent:')).toBeInTheDocument();
    expect(screen.getByText(/Current Player:/)).toBeInTheDocument();
    expectCurrentPlayer(Player.PlayerOne);
    expect(container.querySelectorAll('.cell')).toHaveLength(ROW_MAX * COL_MAX);
    expect(container.querySelector('.player-color-p1')).toBeInTheDocument();
    expect(container.querySelector('.game-frame')).toBeInTheDocument();
  });

  it('places a disc and switches to Player Two after a human move', () => {
    const {container} = render(<Game />);

    playMove(container, 5, 3);

    const cell = container.querySelectorAll('.cell')[5 * COL_MAX + 3];
    expect(cell).toHaveClass('cell-p1');

    expectCurrentPlayer(Player.PlayerTwo);
    expect(container.querySelector('.player-color-p2')).toBeInTheDocument();
  });

  it('shows reset controls after the game has started', () => {
    const {container} = render(<Game />);

    expect(
      screen.queryByRole('button', {name: 'Reset'}),
    ).not.toBeInTheDocument();

    playMove(container, 5, 0);

    expect(screen.getByRole('button', {name: 'Reset'})).toBeInTheDocument();
  });

  it('declares a winner when a player connects four', () => {
    const {container} = render(<Game />);

    const winningSequence: [number, number][] = [
      [5, 0],
      [5, 6],
      [5, 1],
      [5, 5],
      [5, 2],
      [5, 4],
      [5, 3],
    ];

    for (const [row, col] of winningSequence) {
      playMove(container, row, col);
    }

    expect(screen.getByText(/is the winner!/i)).toBeInTheDocument();
    expect(
      within(screen.getByText(/is the winner!/i).closest('p')!).getByText(
        Player.PlayerOne,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Current Player:/)).not.toBeInTheDocument();
  });

  it('prevents further moves after the game is over', () => {
    const {container} = render(<Game />);

    const winningSequence: [number, number][] = [
      [5, 0],
      [5, 6],
      [5, 1],
      [5, 5],
      [5, 2],
      [5, 4],
      [5, 3],
    ];
    for (const [row, col] of winningSequence) {
      playMove(container, row, col);
    }

    const openCell = container.querySelector('.cell-open button');
    expect(openCell).toBeNull();
  });

  it('resets the game to its initial state', () => {
    const {container} = render(<Game />);

    playMove(container, 5, 2);

    fireEvent.click(screen.getByRole('button', {name: 'Reset'}));
    fireEvent.click(screen.getAllByRole('button', {name: 'Reset'})[1]);

    expect(screen.getByText(/Current Player:/)).toBeInTheDocument();
    expectCurrentPlayer(Player.PlayerOne);
    expect(
      screen.queryByRole('button', {name: 'Reset'}),
    ).not.toBeInTheDocument();

    const bottomRowCells = Array.from({length: COL_MAX}, (_, col) =>
      container.querySelectorAll('.cell')[5 * COL_MAX + col],
    );
    bottomRowCells.forEach((cell) => {
      expect(cell).toHaveClass('cell-open');
    });
  });

  it('toggles opponent to bot via settings', () => {
    const {container} = render(<Game />);

    fireEvent.click(getOpponentToggle(container));

    expect(getOpponentToggle(container)).toHaveClass('bg-blue-900');
    expect(
      container.querySelector('button.relative.inline-flex span'),
    ).toHaveClass('translate-x-8');
  });

  it('has the bot take a turn after a human move in bot mode', () => {
    const {container} = render(<Game />);

    fireEvent.click(getOpponentToggle(container));
    playMove(container, 5, 3);

    expectCurrentPlayer(Player.Bot);

    advanceBotTurn();

    expectCurrentPlayer(Player.PlayerOne);

    const botCells = container.querySelectorAll('.cell-bot');
    expect(botCells.length).toBeGreaterThan(0);
  });

  it('disables cells while it is the bot turn', () => {
    const {container} = render(<Game />);

    fireEvent.click(getOpponentToggle(container));
    playMove(container, 5, 1);

    const openButtons = container.querySelectorAll('.cell-open button');
    openButtons.forEach((button) => {
      expect(button).toBeDisabled();
    });
  });

  it('declares a tie when the board is full with no winner', () => {
    mockedUseCounts.mockReturnValue({
      isWinningPlay: () => false,
      isBoardFull: true,
    });

    render(<Game />);

    expect(screen.getByText(/TIE!/)).toBeInTheDocument();
    expect(
      screen.getByText(/The board is full, no one wins/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Current Player:/)).not.toBeInTheDocument();
  });
});
