// Global Async Error Wrapper (Ensures server never silently crashes on async routes)
export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};
