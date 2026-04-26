import * as React from "react"
import { cn } from "../../lib/utils"

const Button = React.forwardRef(({ className, variant = "primary", size = "md", ...props }, ref) => {
  const variants = {
    primary: "bg-accent text-white hover:bg-accent-hover shadow-lg shadow-accent/20",
    secondary: "bg-card border border-border text-foreground hover:bg-card-hover",
    ghost: "text-muted hover:text-foreground hover:bg-card",
    danger: "bg-danger text-white hover:opacity-90",
    outline: "border border-accent text-accent hover:bg-accent-muted",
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
    default: "bg-card border border-border text-muted",
    accent: "bg-accent-muted text-accent border border-accent/20",
    success: "bg-success/10 text-success border border-success/20",
    danger: "bg-danger/10 text-danger border border-danger/20",
    warning: "bg-warning/10 text-warning border border-warning/20",
  }

  return (
    <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider", variants[variant] || variants.default, className)}>
      {children}
    </span>
  )
}

export { Button, Badge }
