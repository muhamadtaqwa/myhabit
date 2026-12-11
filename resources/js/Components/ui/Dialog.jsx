import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { m } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef(({ className, ...props }, ref) => (
    <DialogPrimitive.Overlay asChild ref={ref} {...props}>
        <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={cn(
                'fixed inset-0 z-50 bg-black/60 backdrop-blur-sm',
                className
            )}
        />
    </DialogPrimitive.Overlay>
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef(({ className, children, ...props }, ref) => (
    <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
            ref={ref}
            className="fixed z-50 bottom-0 inset-x-0 max-w-md mx-auto sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 focus:outline-none"
            {...props}
        >
            <m.div
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 440, damping: 34, mass: 0.85 }}
                className={cn(
                    'relative grid w-full gap-4 bg-white dark:bg-zinc-900 shadow-2xl',
                    // Mobile-first bottom sheet drawer style
                    'rounded-t-3xl border-t border-zinc-200 dark:border-zinc-800 p-6',
                    // Desktop center adaptation if larger screen
                    'sm:rounded-2xl sm:border',
                    className
                )}
            >
                {/* Grab handle for bottom sheet */}
                <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto -mt-2 mb-2 sm:hidden" />
                {children}
                <DialogPrimitive.Close className="absolute right-5 top-5 rounded-full p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
                    <X className="h-5 w-5" />
                    <span className="sr-only">Tutup</span>
                </DialogPrimitive.Close>
            </m.div>
        </DialogPrimitive.Content>
    </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({ className, ...props }) => (
    <div className={cn('flex flex-col space-y-1.5 text-left', className)} {...props} />
);
DialogHeader.displayName = 'DialogHeader';

const DialogTitle = React.forwardRef(({ className, ...props }, ref) => (
    <DialogPrimitive.Title
        ref={ref}
        className={cn('text-lg font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight', className)}
        {...props}
    />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef(({ className, ...props }, ref) => (
    <DialogPrimitive.Description
        ref={ref}
        className={cn('text-sm text-zinc-500 dark:text-zinc-400', className)}
        {...props}
    />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
    Dialog,
    DialogPortal,
    DialogOverlay,
    DialogTrigger,
    DialogClose,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
};
