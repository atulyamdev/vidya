import { useState } from 'react';
import { BigButton, IconButton, PinPad } from '../kit/ui';
import { CloseIcon } from '../kit/ui/icons';
import { updateSettings, useSettings } from '../kit/storage';
import { hashPin, makeGrownUpQuestion } from './pin';

type Step = 'enter' | 'create' | 'confirm' | 'forgot';

/** PIN check in front of the parent zone. First use creates the PIN. */
export function ParentGate({
  onUnlock,
  onCancel,
  mode = 'auto',
}: {
  onUnlock: () => void;
  onCancel: () => void;
  /** 'create' skips straight to choosing a new PIN (used by "Change PIN"). */
  mode?: 'auto' | 'create';
}) {
  const settings = useSettings();
  const [step, setStep] = useState<Step | null>(mode === 'create' ? 'create' : null);
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState(0);
  const [question, setQuestion] = useState(makeGrownUpQuestion);

  if (!settings) return null;
  const current: Step = step ?? (settings.pinHash ? 'enter' : 'create');
  const fail = () => setError((n) => n + 1);

  const onDigits = async (digits: string) => {
    switch (current) {
      case 'enter':
        if ((await hashPin(digits)) === settings.pinHash) onUnlock();
        else fail();
        break;
      case 'create':
        setFirstPin(digits);
        setStep('confirm');
        break;
      case 'confirm':
        if (digits === firstPin) {
          await updateSettings({ pinHash: await hashPin(digits) });
          onUnlock();
        } else {
          setStep('create');
          fail();
        }
        break;
      case 'forgot':
        if (digits === question.answer) setStep('create');
        else fail();
        break;
    }
  };

  const copy: Record<Step, { title: string; hint: string }> = {
    enter: { title: 'Grown-ups only', hint: 'Enter your parent PIN' },
    create: { title: 'Create a parent PIN', hint: 'Choose 4 digits that only grown-ups know' },
    confirm: { title: 'Confirm your PIN', hint: 'Enter the same 4 digits again' },
    forgot: { title: 'Reset your PIN', hint: `What is ${question.text}?` },
  };

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={copy[current].title}>
      <div className="sheet">
        <IconButton label="Close" className="sheet__close" onClick={onCancel}>
          <CloseIcon />
        </IconButton>
        <h2>{copy[current].title}</h2>
        <p>{copy[current].hint}</p>
        <PinPad
          key={current}
          length={current === 'forgot' ? question.answer.length : 4}
          onComplete={onDigits}
          error={error}
        />
        {current === 'enter' && (
          <BigButton variant="ghost" onClick={() => {
              setQuestion(makeGrownUpQuestion());
              setStep('forgot');
            }}>
            Forgot PIN?
          </BigButton>
        )}
      </div>
    </div>
  );
}
