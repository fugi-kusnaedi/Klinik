import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

export function FormAlert({
  tone = "error",
  children,
}: {
  tone?: "error" | "success";
  children: ReactNode;
}) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={
        isError
          ? "flex items-start gap-3 border-2 border-destructive bg-[#fbeaea] px-4 py-3 text-base font-bold text-foreground"
          : "flex items-start gap-3 border-2 border-primary bg-[#e7efe8] px-4 py-3 text-base font-bold text-foreground"
      }
    >
      {isError ? (
        <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      ) : (
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
      )}
      <div>{children}</div>
    </div>
  );
}
