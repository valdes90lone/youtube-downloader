import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { WORKFLOW_STEPS } from "../data/downloadMock";
import { faCheck } from "@fortawesome/free-solid-svg-icons";

console.log(WORKFLOW_STEPS);

type Props = {
  currentStep: string;
};

function Stepper({ currentStep }: Props) {
  const findIndex = (step: string): number => {
    return WORKFLOW_STEPS.findIndex((item) => step === item.id);
  };
  console.log(findIndex(currentStep));

  return (
    <>
      <div className="flex  mt-6 ">
        {WORKFLOW_STEPS.map((step) => {
          return (
            <div className="flex items-center" key={step.id}>
              <div className="flex flex-col justify-center items-center  relative">
                <span
                  className={[
                    "inline-flex items-center justify-center bg-base-300 h-8 w-8 p-3 rounded-[50%] border-2",
                    findIndex(step.id) === 0 && "border-primary text-black",
                    findIndex(currentStep) > findIndex(step.id) &&
                      "border-primary text-black bg-primary",
                    currentStep === step.id && "border-primary text-primary",
                  ].join(" ")}
                >
                  <FontAwesomeIcon
                    icon={
                      findIndex(currentStep) > findIndex(step.id) &&
                      findIndex(currentStep) !== 0
                        ? faCheck
                        : step.icon
                    }
                  />
                </span>
                <span className="text-sm">{step.label}</span>
              </div>
              <div
                className={[
                  "mx-2 text-base w-30 border border-x-0 border-t-0",
                  step.number === 4 && "hidden",
                  findIndex(currentStep) > findIndex(step.id) &&
                    "border-primary",
                ].join(" ")}
              ></div>
            </div>
          );
        })}
      </div>
    </>
  );
}
export default Stepper;
