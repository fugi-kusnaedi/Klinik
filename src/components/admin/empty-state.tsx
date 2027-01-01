import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="border-2 border-dashed border-foreground bg-card px-5 py-8 text-base">
      <p className="font-display text-2xl font-bold uppercase">{title}</p>
      <p className="mt-2 max-w-xl text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
