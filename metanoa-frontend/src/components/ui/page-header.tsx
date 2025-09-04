import React from "react"
import { SidebarTrigger } from "./sidebar"
import { Separator } from "./separator"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "./breadcrumb"
import { cn } from "@/editor/lib/utils"

export interface Crumb {
  label: string
  href?: string
  onClick?: () => void
}

interface PageHeaderProps {
  crumbs: Crumb[]
  right?: React.ReactNode
  showSidebarTrigger?: boolean
  className?: string
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  crumbs,
  right,
  showSidebarTrigger = true,
  className,
}) => {
  return (
    <div
      className={cn(
        "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className,
      )}
    >
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
        {showSidebarTrigger && (
          <>
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
          </>
        )}

        {/* Breadcrumbs */}
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((c, idx) => (
              <React.Fragment key={idx}>
                {idx !== 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {idx === crumbs.length - 1 ? (
                    <BreadcrumbPage>{c.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={c.href} onClick={c.onClick}>
                      {c.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-2">{right}</div>
      </div>
    </div>
  )
}

export default PageHeader; 
