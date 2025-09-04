import React from "react"
import { cn } from "@/lib/utils"

interface PageTitleProps {
  title: string
  children?: React.ReactNode
  className?: string
}

export function PageTitle({ title, children, className }: PageTitleProps) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <h1 className="text-3xl font-bold">{title}</h1>
      {children}
    </div>
  )
} 