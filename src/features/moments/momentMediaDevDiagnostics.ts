type ImageDiagnostic = {
  hasInitialUrl: boolean;
  refreshReturnedUrl?: boolean;
  loaded?: boolean;
};

/** Only emit a fixed set of booleans, even if a caller passes extra fields. */
export function logMomentMediaDevDiagnostic(input: ImageDiagnostic): void {
  if (process.env.NODE_ENV !== "development") return;
  console.debug({
    feature: "moments",
    hasInitialUrl: input.hasInitialUrl === true,
    refreshReturnedUrl: input.refreshReturnedUrl === true,
    loaded: input.loaded === true,
  });
}
