import "@testing-library/jest-dom/vitest";
import { beforeEach, afterEach } from "vitest";

// Suppress uncaught exceptions in tests that intentionally test error handling
// These are expected errors from callback error handling tests
const originalError = window.onerror;
const originalUnhandledRejection = window.onunhandledrejection;

beforeEach(() => {
  // Set up error handlers to suppress expected errors in error handling tests
  window.onerror = (message, _source, _lineno, _colno, error) => {
    // Suppress errors that are intentionally thrown in error handling tests
    const errorMessage = error?.message || String(message);
    if (
      errorMessage.includes("Callback error") ||
      errorMessage.includes("Select error") ||
      errorMessage.includes("Click error") ||
      errorMessage.includes("Favorite click error") ||
      errorMessage.includes("Add error") ||
      errorMessage.includes("Cancel error") ||
      errorMessage.includes("KeyDown error") ||
      errorMessage.includes("Navigation failed") ||
      errorMessage.includes("Navigate undefined")
    ) {
      return true; // Suppress the error
    }
    return false; // Let other errors through
  };

  window.onunhandledrejection = (event) => {
    // Suppress unhandled promise rejections from error handling tests
    const errorMessage = event.reason?.message || String(event.reason);
    if (
      errorMessage?.includes("Callback error") ||
      errorMessage?.includes("Select error") ||
      errorMessage?.includes("Click error") ||
      errorMessage?.includes("Favorite click error") ||
      errorMessage?.includes("Add error") ||
      errorMessage?.includes("Cancel error") ||
      errorMessage?.includes("KeyDown error") ||
      errorMessage?.includes("Navigation failed") ||
      errorMessage?.includes("Navigate undefined")
    ) {
      event.preventDefault();
      return true; // Suppress the error
    }
    return false; // Let other errors through
  };
});

afterEach(() => {
  // Restore original error handlers
  window.onerror = originalError;
  window.onunhandledrejection = originalUnhandledRejection;
});
