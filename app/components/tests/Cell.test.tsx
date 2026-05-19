import {render, screen, fireEvent} from '@testing-library/react';
import Cell from '../Cell';
import {Status} from '../../types';

describe('Cell', () => {
  const onCellClick = jest.fn();

  const defaultProps = {
    row: 5,
    col: 3,
    onCellClick,
    disabled: false,
  };

  beforeEach(() => {
    onCellClick.mockClear();
  });

  function getCellElement(container: HTMLElement) {
    return container.querySelector('.cell');
  }

  function getDiscButton(container: HTMLElement) {
    return container.querySelector('button.disc');
  }

  it('renders the outer frame and an inner button', () => {
    const {container} = render(
      <Cell {...defaultProps} status={Status.Open} />,
    );

    expect(container.querySelector('.rounded-full.bg-stone-50')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  describe('cell classes', () => {
    it('applies cell-open when enabled and status is Open', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Open} disabled={false} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-open');
      expect(cell).not.toHaveClass('cell-ineligible');
    });

    it('applies cell-ineligible when status is Ineligible', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Ineligible} disabled={false} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-ineligible');
      expect(cell).not.toHaveClass('cell-open');
    });

    it('applies cell-ineligible when disabled even if status is Open', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Open} disabled={true} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-ineligible');
      expect(cell).not.toHaveClass('cell-open');
    });

    it('applies cell-p1 for Player One', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.PlayerOne} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-p1');
      expect(cell).not.toHaveClass('cell-p2', 'cell-bot', 'cell-open');
    });

    it('applies cell-p2 for Player Two', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.PlayerTwo} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-p2');
      expect(cell).not.toHaveClass('cell-p1', 'cell-bot', 'cell-open');
    });

    it('applies cell-bot for the bot', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Bot} />,
      );
      const cell = getCellElement(container);

      expect(cell).toHaveClass('cell', 'cell-bot');
      expect(cell).not.toHaveClass('cell-p1', 'cell-p2', 'cell-open');
    });
  });

  describe('disc classes', () => {
    it('applies disc-p1 on the button for Player One', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.PlayerOne} />,
      );
      const disc = getDiscButton(container);

      expect(disc).toHaveClass('disc', 'disc-p1');
      expect(disc).not.toHaveClass('disc-p2', 'disc-bot');
    });

    it('applies disc-p2 on the button for Player Two', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.PlayerTwo} />,
      );
      const disc = getDiscButton(container);

      expect(disc).toHaveClass('disc', 'disc-p2');
    });

    it('applies disc-bot on the button for the bot', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Bot} />,
      );
      const disc = getDiscButton(container);

      expect(disc).toHaveClass('disc', 'disc-bot');
    });

    it('renders only base disc class when cell is open', () => {
      const {container} = render(
        <Cell {...defaultProps} status={Status.Open} />,
      );
      const disc = getDiscButton(container);

      expect(disc).toHaveClass('disc');
      expect(disc).not.toHaveClass('disc-p1', 'disc-p2', 'disc-bot');
    });
  });

  describe('click handling', () => {
    it('calls onCellClick with row and col when enabled and open', () => {
      render(<Cell {...defaultProps} row={4} col={2} status={Status.Open} />);

      fireEvent.click(screen.getByRole('button'));

      expect(onCellClick).toHaveBeenCalledTimes(1);
      expect(onCellClick).toHaveBeenCalledWith(4, 2);
    });

    it('does not call onCellClick when disabled', () => {
      render(
        <Cell {...defaultProps} status={Status.Open} disabled={true} />,
      );

      fireEvent.click(screen.getByRole('button'));

      expect(onCellClick).not.toHaveBeenCalled();
    });

    it('does not call onCellClick when status is Ineligible', () => {
      render(
        <Cell {...defaultProps} status={Status.Ineligible} disabled={false} />,
      );

      fireEvent.click(screen.getByRole('button'));

      expect(onCellClick).not.toHaveBeenCalled();
    });

    it('does not call onCellClick when status is occupied by a player', () => {
      render(<Cell {...defaultProps} status={Status.PlayerOne} />);

      fireEvent.click(screen.getByRole('button'));

      expect(onCellClick).not.toHaveBeenCalled();
    });

    it('does not call onCellClick when status is Bot', () => {
      render(<Cell {...defaultProps} status={Status.Bot} />);

      fireEvent.click(screen.getByRole('button'));

      expect(onCellClick).not.toHaveBeenCalled();
    });
  });
});
