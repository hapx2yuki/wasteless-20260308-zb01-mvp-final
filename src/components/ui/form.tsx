"use client";

import {
  FormProvider,
  Controller,
  useFormContext,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import { Label } from "@/components/ui/label";

export const Form = FormProvider;

export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>(props: ControllerProps<TFieldValues, TName>) {
  return <Controller {...props} />;
}

export function FormItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`space-y-2 ${className}`.trim()}>{children}</div>;
}

export function FormLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <Label className="text-sm font-medium text-slate-700">
      {children}
      {required ? <span className="ml-1 text-red-600">*</span> : null}
    </Label>
  );
}

export function FormMessage({
  name,
}: {
  name: string;
}) {
  const { formState } = useFormContext();
  const issue = formState.errors[name];

  if (!issue || typeof issue.message !== "string") {
    return null;
  }

  return <p className="text-sm text-red-600">{issue.message}</p>;
}
