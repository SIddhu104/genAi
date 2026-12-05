export const DEFAULT_CREDIT_MESSAGE = "You are out of credits. Choose a plan to continue.";

export const isInsufficientCreditsError = error =>
  error?.response?.status === 402
  || error?.response?.data?.code === "INSUFFICIENT_CREDITS";

export const goToCreditPlans = (navigate, message = DEFAULT_CREDIT_MESSAGE) => {
  navigate("/billing", { state: { creditMessage: message } });
};
