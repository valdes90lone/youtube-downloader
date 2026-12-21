import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { WORKFLOW_STEPS } from "../data/downloadMock";
import type { StepNumber } from "../types/download";

type StepperProps = { currentStep: StepNumber };

function Stepper({ currentStep }: StepperProps) {
  const currentIndex = WORKFLOW_STEPS.findIndex((step) => step.number === currentStep);

  return (
    <nav aria-label="Étapes du téléchargement" className="mx-auto mt-2 flex w-full max-w-full items-start justify-center px-1 sm:px-4">
      {WORKFLOW_STEPS.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        return (
          <div key={step.id} className="flex min-w-0 flex-1 items-start last:flex-none">
            <div className="flex min-w-0 flex-col items-center gap-2">
              <span
                className={[
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 sm:h-10 sm:w-10",
                  isCompleted && "border-primary bg-primary text-primary-content",
                  isActive && "border-primary bg-primary/10 text-primary",
                  !isCompleted && !isActive && "border-base-300 bg-base-200 text-base-content/50",
                ].filter(Boolean).join(" ")}
                aria-current={isActive ? "step" : undefined}
              >
                {isCompleted ? <FontAwesomeIcon icon={faCheck} /> : step.number}
              </span>
              <span className={[
                "max-w-20 text-center text-[11px] leading-tight sm:max-w-none sm:text-sm",
                isActive && "font-semibold text-primary",
                !isActive && !isCompleted && "text-base-content/50",
              ].filter(Boolean).join(" ")}>
                {step.label}
              </span>
            </div>
            {index < WORKFLOW_STEPS.length - 1 && (
              <div className={`mx-1 mt-4 h-0.5 min-w-2 flex-1 sm:mx-3 ${isCompleted ? "bg-primary" : "bg-base-300"}`} />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default Stepper;
