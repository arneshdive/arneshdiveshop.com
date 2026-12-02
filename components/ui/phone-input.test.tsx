// @vitest-environment happy-dom
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

vi.mock('@iconify/react', () => ({ Icon: () => null }));

import { PhoneInput } from './phone-input';

afterEach(cleanup);

function Harness({ initial = '', onValue }: { initial?: string; onValue?: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  return (
    <PhoneInput
      value={value}
      onChange={(v) => {
        setValue(v);
        onValue?.(v);
      }}
    />
  );
}

const numberInput = () => screen.getByRole('textbox') as HTMLInputElement;
const countryButton = () => screen.getByRole('button', { name: 'Pilih kode negara' });

describe('PhoneInput', () => {
  it('defaults to +62 and emits E.164 for a local 08xx number', () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    expect(countryButton().textContent).toContain('+62');
    fireEvent.change(numberInput(), { target: { value: '0812-3456-7890' } });
    expect(onValue).toHaveBeenLastCalledWith('+6281234567890');
  });

  it('shows a legacy stored value as the national number', () => {
    render(<Harness initial="6281234567890" />);
    expect(numberInput().value).toBe('81234567890');
    expect(countryButton().textContent).toContain('+62');
  });

  it('switches country when a full international number is pasted', () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.change(numberInput(), { target: { value: '+65 9123 4567' } });
    expect(countryButton().textContent).toContain('+65');
    expect(numberInput().value).toBe('91234567');
    expect(onValue).toHaveBeenLastCalledWith('+6591234567');
  });

  it('searches countries by name and dial code, and re-emits with the new code', () => {
    const onValue = vi.fn();
    render(<Harness initial="+6591234567" onValue={onValue} />);
    fireEvent.click(countryButton());
    const search = screen.getByRole('combobox');

    fireEvent.change(search, { target: { value: 'singap' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([expect.stringContaining('+65')]);

    fireEvent.change(search, { target: { value: '+62' } });
    const options = screen.getAllByRole('option');
    expect(options[0]!.textContent).toContain('+62');

    act(() => {
      fireEvent.click(options[0]!);
    });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(countryButton().textContent).toContain('+62');
    // national digits kept, now under +62 (91234567 isn't a valid ID number)
    expect(onValue).toHaveBeenLastCalledWith('+6291234567');
  });

  it('lets you type an international number starting with +', () => {
    const onValue = vi.fn();
    render(<Harness onValue={onValue} />);
    fireEvent.change(numberInput(), { target: { value: '+' } });
    expect(numberInput().value).toBe('+');
    fireEvent.change(numberInput(), { target: { value: '+6' } });
    expect(numberInput().value).toBe('+6');
    fireEvent.change(numberInput(), { target: { value: '+6591234567' } });
    expect(countryButton().textContent).toContain('+65');
    expect(numberInput().value).toBe('91234567');
    expect(onValue).toHaveBeenLastCalledWith('+6591234567');
  });

  it('emits an empty string when cleared', () => {
    const onValue = vi.fn();
    render(<Harness initial="+6281234567890" onValue={onValue} />);
    fireEvent.change(numberInput(), { target: { value: '' } });
    expect(onValue).toHaveBeenLastCalledWith('');
  });
});
