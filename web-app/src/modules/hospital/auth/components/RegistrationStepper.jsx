import Icon from '../../../../components/ui/Icon.jsx';

export default function RegistrationStepper({ steps, currentStep, maxReachedStep, onStepClick }) {
  const progressPct = Math.round(((currentStep + 1) / steps.length) * 100);

  return (
    <div className="hauth-stepper" aria-label="Registration progress">
      <div className="hauth-stepper__meta">
        <span>
          Step {currentStep + 1} of {steps.length} — <strong>{steps[currentStep].title}</strong>
        </span>
        <span className="mono">{progressPct}%</span>
      </div>

      <div
        className="hauth-stepper__bar"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="hauth-stepper__fill" style={{ width: `${progressPct}%` }} />
      </div>

      <ol className="hauth-stepper__list">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStep;
          const isCompleted = idx < currentStep;
          const canJump = idx <= maxReachedStep && idx !== currentStep;

          return (
            <li key={step.id} className="hauth-stepper__item">
              <button
                type="button"
                className={`hauth-stepper__btn ${isCurrent ? 'is-current' : ''} ${
                  isCompleted ? 'is-completed' : ''
                }`}
                disabled={!canJump}
                onClick={() => canJump && onStepClick(idx)}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span className="hauth-stepper__num" aria-hidden="true">
                  {isCompleted ? <Icon name="check" size={13} strokeWidth={2.5} /> : idx + 1}
                </span>
                <span className="hauth-stepper__label">{step.shortTitle}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
