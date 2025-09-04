import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from "@/components/ui/breadcrumb"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "react-router-dom"
import React from "react"

// Add interface for selected client
interface SelectedClient {
  id: number;
  header: string; // This is the client name
  name?: string;
  [key: string]: any;
}

interface SiteHeaderProps {
  selectedClient?: SelectedClient | null;
  onClientReset?: () => void;
}

export function SiteHeader({ selectedClient, onClientReset }: SiteHeaderProps) {
  // Add translation hook
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = React.useState(false)

  // Utility function to clean up corrupted URLs
  const cleanupUrl = (pathname: string) => {
    const segments = pathname.split('/').filter(segment => segment !== '')
    const cleanedSegments: string[] = []
    
    segments.forEach((segment) => {
      // Normalize segment to avoid literal 'client' noise (we use 'clients' as route)
      const normalized = segment === 'client' ? 'clients' : segment
      // Only add segment if it's not a duplicate of the last segment
      if (cleanedSegments.length === 0 || normalized !== cleanedSegments[cleanedSegments.length - 1]) {
        cleanedSegments.push(normalized)
      }
    })
    
    const cleanedPath = '/' + cleanedSegments.join('/')
    
    // If the cleaned path is different from the current path, navigate to the cleaned path
    if (cleanedPath !== pathname) {
      navigate(cleanedPath, { replace: true })
      return cleanedPath
    }
    
    return pathname
  }

  // Clean up URL on component mount and when location changes
  React.useEffect(() => {
    const cleanedPath = cleanupUrl(location.pathname)
    // If URL was cleaned up, the navigation will trigger a re-render
  }, [location.pathname])

  // Function to generate breadcrumb items based on current path and selected client
  const generateBreadcrumbItems = () => {
    const pathSegments = location.pathname.split('/').filter(segment => segment !== '')
    
    // Process the current path and segments
    
    // If we're at the root, show just "Home"
    if (pathSegments.length === 0) {
      return [
        {
          label: t('breadcrumb.home'),
          path: '/',
          isCurrent: true
        }
      ]
    }

    const breadcrumbItems = []
    let currentPath = ''

    // Add home as the first item
    breadcrumbItems.push({
      label: t('breadcrumb.home'),
      path: '/',
      isCurrent: false
    })

    // Build breadcrumb items for each path segment
    // Handle potential duplicate segments by tracking unique segments
    const uniqueSegments: string[] = []
    pathSegments.forEach((segment) => {
      // Normalize segment to avoid literal 'client' noise (we use 'clients' as route)
      const normalized = segment === 'client' ? 'clients' : segment
      // Only add segment if it's not a duplicate of the last segment
      if (uniqueSegments.length === 0 || normalized !== uniqueSegments[uniqueSegments.length - 1]) {
        uniqueSegments.push(normalized)
      }
    })

    // Process unique segments

    uniqueSegments.forEach((segment, index) => {
      currentPath += `/${segment}`
      
      // Map path segments to readable labels
      let label = segment
      switch (segment) {
        case 'calendar':
          label = t('breadcrumb.calendar')
          break
        case 'clients':
          label = t('breadcrumb.clients')
          break
        case 'library':
          label = t('breadcrumb.library')
          break
        case 'whatsapp':
          label = t('breadcrumb.whatsapp')
          break
        default:
          // For unknown segments, capitalize the first letter
          label = segment.charAt(0).toUpperCase() + segment.slice(1)
      }

      breadcrumbItems.push({
        label,
        path: currentPath,
        isCurrent: index === uniqueSegments.length - 1
      })
    })

    // Only show client name in breadcrumb when actually on the /clients page
    if (selectedClient && uniqueSegments.includes('clients') && location.pathname === '/clients') {
      const clientsBreadcrumb = breadcrumbItems.find(item => item.label === t('breadcrumb.clients'))
      if (clientsBreadcrumb) {
        clientsBreadcrumb.isCurrent = false
      }
      breadcrumbItems.push({
        label: selectedClient.name || selectedClient.header || 'Client',
        path: '/clients',
        isCurrent: true
      })
    }

    return breadcrumbItems
  }

  const breadcrumbItems = generateBreadcrumbItems()
  const ITEMS_TO_DISPLAY = 3

  // Handler for breadcrumb navigation
  const handleBreadcrumbClick = (path: string, label: string) => {
    // If clicking on "Clients" breadcrumb and we have a selected client, reset the client
    if (label === t('breadcrumb.clients') && selectedClient && onClientReset) {
      onClientReset()
    } else {
      navigate(path)
    }
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        {/* Replace static header title with dynamic breadcrumb */}
        <Breadcrumb>
          <BreadcrumbList>
            {breadcrumbItems.length > ITEMS_TO_DISPLAY ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink 
                    onClick={() => handleBreadcrumbClick('/', t('breadcrumb.home'))}
                    className="cursor-pointer"
                  >
                    {breadcrumbItems[0].label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <DropdownMenu open={open} onOpenChange={setOpen}>
                    <DropdownMenuTrigger
                      className="flex items-center gap-1"
                      aria-label="Toggle menu"
                    >
                      <BreadcrumbEllipsis className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {breadcrumbItems.slice(1, -2).map((item, index) => (
                        <DropdownMenuItem key={index}>
                          <button
                            onClick={() => handleBreadcrumbClick(item.path, item.label)}
                            className="w-full text-left"
                          >
                            {item.label}
                          </button>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                {breadcrumbItems.slice(-ITEMS_TO_DISPLAY + 1).map((item, index) => (
                  <BreadcrumbItem key={index}>
                    {item.isCurrent ? (
                      <BreadcrumbPage className="max-w-20 truncate md:max-w-none">
                        {item.label}
                      </BreadcrumbPage>
                    ) : (
                      <>
                        <BreadcrumbLink 
                          onClick={() => handleBreadcrumbClick(item.path, item.label)}
                          className="cursor-pointer max-w-20 truncate md:max-w-none"
                        >
                          {item.label}
                        </BreadcrumbLink>
                        <BreadcrumbSeparator />
                      </>
                    )}
                  </BreadcrumbItem>
                ))}
              </>
            ) : (
              // Show all items for short breadcrumbs
              breadcrumbItems.map((item, index) => (
                <BreadcrumbItem key={index}>
                  {item.isCurrent ? (
                    <BreadcrumbPage className="max-w-20 truncate md:max-w-none">
                      {item.label}
                    </BreadcrumbPage>
                  ) : (
                    <>
                      <BreadcrumbLink 
                        onClick={() => handleBreadcrumbClick(item.path, item.label)}
                        className="cursor-pointer max-w-20 truncate md:max-w-none"
                      >
                        {item.label}
                      </BreadcrumbLink>
                      {index < breadcrumbItems.length - 1 && <BreadcrumbSeparator />}
                    </>
                  )}
                </BreadcrumbItem>
              ))
            )}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" asChild size="sm" className="hidden sm:flex">
            <a
              href="https://github.com/shadcn-ui/ui/tree/main/apps/v4/app/(examples)/dashboard"
              rel="noopener noreferrer"
              target="_blank"
              className="dark:text-foreground"
            >
              {/* Internationalized GitHub button label */}
              {t("header.github")}
            </a>
          </Button>
        </div>
      </div>
    </header>
  )
}
