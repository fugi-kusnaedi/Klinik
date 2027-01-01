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
          : "flex items-start gap-3 border-2 border-[#0F2747] bg-[#E5F0FA] px-4 py-3 text-base font-bold text-[#0F2747]"
      }
    >
      {isError ? (
        <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
      ) : (
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#0F2747]" />
      )}
      <div>{children}</div>
    </div>
  );
}
