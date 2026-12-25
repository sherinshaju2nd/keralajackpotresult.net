"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Submit button that answers the tap at once: it shows a spinner until the result page is there. */
const SubmitButton = ({ className, pendingText, children }: { className: string; pendingText: string; children: ReactNode }) => {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" aria-busy={pending} disabled={pending}>
      {pending ? (
        <>
          <span className="spinner" aria-hidden="true" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default SubmitButton;
