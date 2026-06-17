"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Failband Dialog: a proper centered modal.
// Base UI Dialog provides: focus trap, Escape to dismiss, click-outside to dismiss (backdrop click).
// Visual: warm paper-0 background, 6px radius (modal gets the largest radius per design.json),
// the modal shadow token (2px hard offset + 1px hairline, no blur), backdrop dim.
// Mobile: full-screen sheet via @media max-width via Tailwind responsive utilities.
//
// Base UI dialog parts used:
//   DialogPrimitive.Root: state machine (open/onOpenChange)
//   DialogPrimitive.Trigger: opens the dialog
//   DialogPrimitive.Portal: mounts outside normal DOM flow
//   DialogPrimitive.Backdrop: dims the page (NOT Overlay; Base UI uses Backdrop)
//   DialogPrimitive.Popup: the actual dialog surface (NOT Content)
//   DialogPrimitive.Close: close button / close trigger
//   DialogPrimitive.Title: accessible heading
//   DialogPrimitive.Description: accessible description

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

// Backdrop: dims the brand surface behind the modal.
// Subdued dim, no blur (glassmorphism banned per DESIGN.md).
// Base UI applies data-open / data-closed attributes; we use opacity transitions on those.
function DialogBackdrop({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-backdrop"
      className={cn(
        "fixed inset-0 z-50",
        "bg-[var(--color-ink)]/30",
        // Base UI adds data-open / data-starting-style / data-ending-style attributes
        "opacity-0 transition-opacity duration-[200ms]",
        "data-[open]:opacity-100",
        // Respect motion preference
        "motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}

// Popup: centered modal surface.
// 6px radius, modal shadow, no glow. Full-screen sheet on narrow viewports.
function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
}) {
  return (
    <DialogPortal>
      <DialogBackdrop />
      <DialogPrimitive.Popup
        data-slot="dialog-popup"
        className={cn(
          // Positioning: centered with transform
          "fixed z-50",
          "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
          // Size
          "w-[calc(100%-2rem)] max-w-lg",
          "max-h-[calc(100dvh-3rem)] overflow-y-auto",
          // Full-screen sheet on narrow (mobile bottom sheet)
          "max-sm:w-full max-sm:max-w-none max-sm:inset-x-0 max-sm:bottom-0 max-sm:top-auto max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none max-sm:max-h-[90dvh]",
          // Visual
          "bg-[var(--color-paper-0)] text-[var(--color-ink)]",
          "rounded-[6px]",
          "[box-shadow:var(--shadow-modal)]",
          "border border-[var(--color-rule)]",
          // Entry/exit via Base UI data attributes
          "opacity-0 scale-[0.97] transition-[opacity,transform] duration-[200ms] [transition-timing-function:cubic-bezier(0.2,0,0,1)]",
          "data-[open]:opacity-100 data-[open]:scale-100",
          "motion-reduce:transition-none",
          // Focus management
          "outline-none",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close-btn"
            className={cn(
              "absolute top-3 right-3",
              "inline-flex items-center justify-center",
              "size-8 rounded-[4px]",
              "text-[var(--color-muted)] hover:text-[var(--color-ink)]",
              "hover:bg-[var(--color-paper-1)]",
              "transition-colors duration-[120ms]",
              "focus-visible:outline-2 focus-visible:outline-[var(--color-brick)] focus-visible:outline-offset-2",
              "cursor-pointer"
            )}
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1",
        "px-6 pt-5 pb-4",
        "border-b border-[var(--color-rule)]",
        className
      )}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        "px-6 py-4",
        "border-t border-[var(--color-rule)]",
        "bg-[var(--color-paper-1)]",
        className
      )}
      {...props}
    />
  );
}

function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-archivo text-[var(--text-title)] font-semibold leading-snug",
        "text-[var(--color-ink-strong)]",
        className
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "font-archivo text-[var(--text-body-ui)] leading-relaxed",
        "text-[var(--color-muted)]",
        className
      )}
      {...props}
    />
  );
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("px-6 py-5", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogBody,
  DialogHeader,
  DialogBackdrop,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
