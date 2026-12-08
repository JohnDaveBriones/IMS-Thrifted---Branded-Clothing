"use client";

import { useActionState, useState } from "react";
import { sellItem, type SaleState } from "./actions";
import { BagIcon } from "@/components/icons";

export function SellButton({ itemId, label }: { itemId: number; label: string }) {
  const [state, formAction, pending] = useActionState<SaleState | null, FormData>(
    sellItem,
    null,
  );
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={pending}
        className="btn-primary py-2 text-[12px]"
      >
        <BagIcon className="h-4 w-4" />
        {pending ? "Saving..." : "Sell"}
      </button>

      {state?.error && (
        <p role="alert" className="mt-1.5 max-w-[220px] text-[11px] text-danger">
          {state.error}
        </p>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm"
          onClick={() => !pending && setOpen(false)}
        >
          <div
            className="card w-full max-w-sm p-6 text-center shadow-[0_24px_60px_-32px_rgba(80,50,20,0.5)]"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="label-caps">Confirm sale</p>
            <h2 className="mt-2 font-display text-[20px] leading-tight text-ink">
              Record this sale?
            </h2>
            <p className="mt-2 text-[12.5px] text-muted">
              This will mark{" "}
              <span className="font-semibold text-ink">{label}</span> as{" "}
              <strong className="text-ink">Sold</strong> and write an{" "}
              <strong className="text-ink">In Stock → Sold</strong> entry to its
              status history.
            </p>

            <form action={formAction} className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <input type="hidden" name="itemId" value={itemId} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="btn-ghost px-4 py-2 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                name="confirm"
                value="1"
                disabled={pending}
                className="btn-primary px-4 py-2 text-[12px]"
              >
                <BagIcon className="h-4 w-4" />
                {pending ? "Saving..." : "Confirm sale"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}