import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

import { WORKFLOW_STEPS } from "../data/downloadMock";
import type { StepNumber } from "../types/download";

type StepperProps = {
  currentStep: StepNumber;
};

function Stepper({ currentStep }: StepperProps) {
  const currentIndex = WORKFLOW_STEPS.findIndex(
    (step) => step.number === currentStep,
  );

  return (
    <div className="mx-auto mt-6 flex w-full max-w-3xl items-center justify-center px-2 sm:px-4">
      {WORKFLOW_STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const isUpcoming = index > currentIndex;

        return (
          <div
            key={step.id}
            className="flex min-w-0 flex-1 items-center last:flex-none"
          >
            <div className="flex min-w-0 flex-col items-center gap-2">
              <span
                className={[
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300",
                  isCompleted &&
                    "border-primary bg-primary text-primary-content",
                  isActive && "border-primary bg-primary/10 text-primary",
                  isUpcoming &&
                    "border-base-300 bg-base-200 text-base-content/50",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-current={isActive ? "step" : undefined}
              >
                {isCompleted ? <FontAwesomeIcon icon={faCheck} /> : step.number}
              </span>

              <span
                className={[
                  "text-center text-xs sm:text-sm",
                  isActive && "font-semibold text-primary",
                  isUpcoming && "text-base-content/50",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {step.label}
              </span>
            </div>

            {index < WORKFLOW_STEPS.length - 1 && (
              <div
                className={[
                  "mx-1 mb-6 h-0.5 min-w-2 flex-1 transition-colors duration-300 sm:mx-2",
                  isCompleted ? "bg-primary" : "bg-base-300",
                ].join(" ")}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default Stepper;
