import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "primary", size = "md", ...props }, ref) => {
  const variants = {
    primary: "bg-accent text-white hover:bg-accent-hover shadow-lg shadow-accent/20 active:scale-[0.98]",
    secondary: "bg-white border border-slate-200 text-slate-900 hover:bg-slate-50 hover:border-slate-300 shadow-sm",
    ghost: "text-slate-500 hover:text-slate-900 hover:bg-slate-100",
    danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-lg shadow-rose-600/10 active:scale-[0.98]",
    outline: "border border-accent text-accent hover:bg-accent/5",
  }

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  }

  return (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  )
})
Button.displayName = "Button"

const Badge = ({ children, variant = "default", className }) => {
  const variants = {
    default: "bg-slate-100 border border-slate-200 text-slate-600",
    accent: "bg-accent/5 text-accent border border-accent/10",
    success: "bg-emerald-50 text-emerald-600 border border-emerald-100",
    danger: "bg-rose-50 text-rose-600 border border-rose-100",
    warning: "bg-amber-50 text-warning border border-amber-100",
  }

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider", variants[variant] || variants.default, className)}>
      {children}
    </span>
  )
}

export { Button, Badge }
