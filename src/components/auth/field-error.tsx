import { CircleAlert } from "lucide-react";

export function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) {
    return null;
  }

  return (
    <p id={id} className="flex items-start gap-1.5 text-base font-bold text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <span>{errors[0]}</span>
    </p>
  );
}
