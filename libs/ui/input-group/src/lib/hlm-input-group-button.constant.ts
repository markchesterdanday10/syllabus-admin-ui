import { cva } from 'class-variance-authority';

export const inputGroupAddonVariants = cva(
  'gap-2 rounded-md text-xs/relaxed flex items-center shadow-none',
  {
    variants: {
      size: {
        xs: "h-5 gap-1 rounded-[calc(var(--radius-sm)-2px)] px-1 [&>ng-icon:not([class*='text-'])]:text-[length:--spacing(3)]",
        sm: 'gap-1',
        'icon-xs': 'size-6 p-0 has-[>ng-icon]:p-0',
        'icon-sm': 'size-7 p-0 has-[>ng-icon]:p-0',
      },
    },
    defaultVariants: {
      size: 'xs',
    },
  },
);
