"use client";

import Link from "next/link";
import { type LucideIcon } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-2">
        <p className="text-sm font-semibold tracking-[0.2em] text-emerald-700 uppercase">
          {eyebrow}
        </p>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-slate-600 md:text-base">
            {description}
          </p>
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function ActionLink({
  href,
  label,
  variant = "outline",
}: {
  href: string;
  label: string;
  variant?: "default" | "outline";
}) {
  return (
    <Link
      href={href}
      className={buttonVariants({
        variant,
        size: "default",
        className: "active:scale-[0.98]",
      })}
    >
      {label}
    </Link>
  );
}

export function MetricCard({
  title,
  value,
  unit,
  trendText,
  children,
  emphasis = false,
}: {
  title: string;
  value: string;
  unit: string;
  trendText: string;
  children?: React.ReactNode;
  emphasis?: boolean;
}) {
  return (
    <Card className="border-slate-200 bg-white/95 shadow-sm transition-shadow duration-150 hover:shadow-md">
      <CardHeader className="space-y-3">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        <div className="flex items-end gap-2">
          <span
            className={cn(
              "font-semibold tracking-tight text-slate-900",
              emphasis ? "text-4xl md:text-5xl" : "text-3xl",
            )}
          >
            {value}
          </span>
          <span className="pb-1 text-sm font-medium text-slate-500">{unit}</span>
        </div>
        <p className="text-sm text-emerald-700">{trendText}</p>
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center">
      <Icon className="mb-4 size-12 text-slate-400" />
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
      <Link
        href={ctaHref}
        className={buttonVariants({
          variant: "default",
          size: "default",
          className: "mt-5 active:scale-[0.98]",
        })}
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

export function ErrorState({
  icon: Icon,
  title,
  description,
  onRetry,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-red-50/70 px-6 py-16 text-center">
      <Icon className="mb-4 size-12 text-red-500" />
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
      <Button
        variant="destructive"
        className="mt-5 active:scale-[0.98]"
        onClick={onRetry}
      >
        再試行する
      </Button>
    </div>
  );
}

export function ResultCount({
  total,
  page,
  perPage,
}: {
  total: number;
  page: number;
  perPage: number;
}) {
  const start = total === 0 ? 0 : (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  return (
    <p className="text-sm text-slate-500">
      全{total}件中 {start}-{end}件を表示
    </p>
  );
}

export function AppPagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).slice(0, 5);

  return (
    <Pagination className="justify-end">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            text="前へ"
            onClick={(event) => {
              event.preventDefault();
              onPageChange(Math.max(1, page - 1));
            }}
          />
        </PaginationItem>
        {pages.map((item) => (
          <PaginationItem key={item}>
            <PaginationLink
              href="#"
              isActive={item === page}
              onClick={(event) => {
                event.preventDefault();
                onPageChange(item);
              }}
            >
              {item}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext
            href="#"
            text="次へ"
            onClick={(event) => {
              event.preventDefault();
              onPageChange(Math.min(totalPages, page + 1));
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
