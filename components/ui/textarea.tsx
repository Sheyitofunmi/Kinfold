import * as React from "react";
import { cn } from "cn";

import { fieldVariants, type FieldVariantProps } from "@/components/ui/field-styles";

const textareaSizes = {
  md: "h-auto min-h-28 py-2.5",
  lg: "h-auto min-h-36 py-3",
} as const;

function Textarea({
  className,
  fieldSize,
  ...props
}: React.ComponentProps<"textarea"> & FieldVariantProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldVariants({ fieldSize }),
        "field-sizing-content",
        textareaSizes[fieldSize ?? "md"],
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
