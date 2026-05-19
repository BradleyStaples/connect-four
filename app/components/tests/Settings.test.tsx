import {render, screen, fireEvent} from '@testing-library/react';
import Settings from '../Settings';
import {Player} from '../../types';

describe('Settings', () => {
  const toggleOponentType = jest.fn();
  const onReset = jest.fn();

  const defaultProps = {
    opponentIsBot: false,
    toggleOponentType,
    gameHasStarted: false,
    onReset,
  };

  beforeEach(() => {
    toggleOponentType.mockClear();
    onReset.mockClear();
  });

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

  function getOpponentToggle(container: HTMLElement) {
    return container.querySelector(
      'button.relative.inline-flex.h-8.w-16',
    ) as HTMLButtonElement;
  }

  function getToggleThumb(container: HTMLElement) {
    return container.querySelector(
      'button.relative.inline-flex.h-8.w-16 span',
    ) as HTMLSpanElement;
  }

  it('renders opponent labels and instructions', () => {
    render(<Settings {...defaultProps} />);

    expect(screen.getByText('Set your opponent:')).toBeInTheDocument();
    expect(screen.getByText(Player.PlayerTwo)).toBeInTheDocument();
    expect(screen.getByText(Player.Bot)).toBeInTheDocument();
  });

  describe('opponent toggle', () => {
    it('calls toggleOponentType when clicked and game has not started', () => {
      const {container} = render(<Settings {...defaultProps} />);
      const toggle = getOpponentToggle(container);

      fireEvent.click(toggle);

      expect(toggleOponentType).toHaveBeenCalledTimes(1);
    });

    it('is enabled before the game starts', () => {
      const {container} = render(<Settings {...defaultProps} />);
      expect(getOpponentToggle(container)).toBeEnabled();
    });

    it('is disabled after the game has started', () => {
      const {container} = render(
        <Settings {...defaultProps} gameHasStarted={true} />,
      );
      expect(getOpponentToggle(container)).toBeDisabled();
    });

    it('uses bg-blue-400 when opponent is human and game has not started', () => {
      const {container} = render(
        <Settings {...defaultProps} opponentIsBot={false} />,
      );
      expect(getOpponentToggle(container)).toHaveClass('bg-blue-400');
    });

    it('uses bg-blue-900 when opponent is bot and game has not started', () => {
      const {container} = render(
        <Settings {...defaultProps} opponentIsBot={true} />,
      );
      expect(getOpponentToggle(container)).toHaveClass('bg-blue-900');
    });

    it('uses bg-gray-300 when the game has started', () => {
      const {container} = render(
        <Settings {...defaultProps} gameHasStarted={true} />,
      );
      expect(getOpponentToggle(container)).toHaveClass('bg-gray-300');
    });

    it('positions thumb on the left for human opponent', () => {
      const {container} = render(
        <Settings {...defaultProps} opponentIsBot={false} />,
      );
      expect(getToggleThumb(container)).toHaveClass('translate-x-1');
    });

    it('positions thumb on the right for bot opponent', () => {
      const {container} = render(
        <Settings {...defaultProps} opponentIsBot={true} />,
      );
      expect(getToggleThumb(container)).toHaveClass('translate-x-8');
    });

    it('does not call toggleOponentType when disabled', () => {
      const {container} = render(
        <Settings {...defaultProps} gameHasStarted={true} />,
      );

      fireEvent.click(getOpponentToggle(container));

      expect(toggleOponentType).not.toHaveBeenCalled();
    });
  });

  describe('reset flow', () => {
    it('does not show reset controls before the game starts', () => {
      render(<Settings {...defaultProps} gameHasStarted={false} />);

      expect(
        screen.queryByRole('button', {name: 'Reset'}),
      ).not.toBeInTheDocument();
      expect(screen.queryByText('Reset the game?')).not.toBeInTheDocument();
    });

    it('shows the reset opener when the game has started', () => {
      render(<Settings {...defaultProps} gameHasStarted={true} />);

      expect(screen.getByRole('button', {name: 'Reset'})).toBeInTheDocument();
      expect(screen.getByText('Reset the game?')).toBeInTheDocument();
      expect(
        screen.getByText(/This action cannot be undone/i),
      ).toBeInTheDocument();
    });

    it('opens the confirmation dialog when reset is clicked', () => {
      const {container} = render(
        <Settings {...defaultProps} gameHasStarted={true} />,
      );
      const dialog = container.querySelector('dialog') as HTMLDialogElement;

      fireEvent.click(screen.getByRole('button', {name: 'Reset'}));

      expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled();
      expect(dialog).toHaveAttribute('open');
    });

    it('closes the dialog when cancel is clicked', () => {
      const {container} = render(
        <Settings {...defaultProps} gameHasStarted={true} />,
      );
      const dialog = container.querySelector('dialog') as HTMLDialogElement;

      fireEvent.click(screen.getByRole('button', {name: 'Reset'}));
      fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

      expect(HTMLDialogElement.prototype.close).toHaveBeenCalled();
      expect(dialog).not.toHaveAttribute('open');
    });

    it('calls onReset when reset is confirmed in the dialog', () => {
      render(<Settings {...defaultProps} gameHasStarted={true} />);

      fireEvent.click(screen.getByRole('button', {name: 'Reset'}));

      const resetButtons = screen.getAllByRole('button', {name: 'Reset'});
      fireEvent.click(resetButtons[1]);

      expect(onReset).toHaveBeenCalledTimes(1);
    });

    it('does not call onReset when cancel is clicked', () => {
      render(<Settings {...defaultProps} gameHasStarted={true} />);

      fireEvent.click(screen.getByRole('button', {name: 'Reset'}));
      fireEvent.click(screen.getByRole('button', {name: 'Cancel'}));

      expect(onReset).not.toHaveBeenCalled();
    });
  });
});
