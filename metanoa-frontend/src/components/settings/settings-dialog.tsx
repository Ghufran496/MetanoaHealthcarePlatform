"use client"

import * as React from "react"
import {
  User,
  Settings2,
  Building2,
  Users,
} from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

// Import the page components
import {
  ProfilePage,
  PreferencesPage,
  OrganisationPage,
  PeoplePage,
} from "./pages"

// Define the menu item type for better type safety
type MenuItem = {
  name: string
  icon: React.ComponentType<{ className?: string }>
}

// Define the group type
type MenuGroup = {
  title: string
  items: MenuItem[]
}

const data: { groups: MenuGroup[] } = {
  groups: [
    {
      title: "Account",
      items: [
        { name: "Profile", icon: User },
        { name: "Preferences", icon: Settings2 },
      ]
    },
    {
      title: "Admin",
      items: [
        { name: "Organisation", icon: Building2 },
        { name: "People", icon: Users },
      ]
    }
  ]
}

export function SettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  // State to track the currently selected menu item
  const [selectedItem, setSelectedItem] = React.useState<string>("Profile")
  
  // State to track the maximum height needed across all pages
  const [maxContentHeight, setMaxContentHeight] = React.useState<number>(0)
  
  // Refs to measure each page's content height
  const profileRef = React.useRef<HTMLDivElement>(null)
  const preferencesRef = React.useRef<HTMLDivElement>(null)
  const organisationRef = React.useRef<HTMLDivElement>(null)
  const peopleRef = React.useRef<HTMLDivElement>(null)

  // Function to handle menu item clicks
  const handleMenuItemClick = (itemName: string) => {
    setSelectedItem(itemName)
  }

  // Function to calculate the maximum height needed across all pages
  const calculateMaxHeight = () => {
    const heights = [
      profileRef.current?.scrollHeight || 0,
      preferencesRef.current?.scrollHeight || 0,
      organisationRef.current?.scrollHeight || 0,
      peopleRef.current?.scrollHeight || 0
    ]
    
    const maxHeight = Math.max(...heights)
    if (maxHeight > 0) {
      // Add a small buffer to prevent slight height increases
      const heightWithBuffer = maxHeight + 20
      setMaxContentHeight(heightWithBuffer)
    }
  }
  
  // Function to render all pages for height measurement (hidden)
  const renderAllPagesForMeasurement = () => (
    <div className="absolute -left-[9999px] top-0" style={{ visibility: 'hidden' }}>
      <div ref={profileRef}><ProfilePage /></div>
      <div ref={preferencesRef}><PreferencesPage /></div>
      <div ref={organisationRef}><OrganisationPage /></div>
      <div ref={peopleRef}><PeoplePage /></div>
    </div>
  )
  
  // Function to render the content based on selected item
  const renderContent = () => {
    switch (selectedItem) {
      case "Profile":
        return <ProfilePage />
      case "Preferences":
        return <PreferencesPage />
      case "Organisation":
        return <OrganisationPage />
      case "People":
        return <PeoplePage />
      default:
        return <ProfilePage />
    }
  }
  
  // Effect to measure all pages when dialog opens
  React.useEffect(() => {
    if (open) {
      // Use multiple measurement attempts to catch dynamic content changes
      const measureHeights = () => {
        calculateMaxHeight()
      }
      
      // Initial measurement
      const initialTimer = setTimeout(measureHeights, 100)
      
      // Additional measurements to catch dynamic content
      const dynamicTimer = setTimeout(measureHeights, 500)
      const finalTimer = setTimeout(measureHeights, 1000)
      
      return () => {
        clearTimeout(initialTimer)
        clearTimeout(dynamicTimer)
        clearTimeout(finalTimer)
      }
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 max-h-[80vh] w-[80vw] max-w-[1200px] min-w-[1000px]">
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <DialogDescription className="sr-only">
          Customize your settings here.
        </DialogDescription>
        
        {/* Hidden pages for height measurement */}
        {renderAllPagesForMeasurement()}
        
        <div className="flex h-full">
          <div className="w-72 border-r bg-sidebar p-4">
            <nav className="space-y-6">
              {data.groups.map((group) => (
                <div key={group.title}>
                  <h3 className="px-3 py-2 text-xs font-semibold text-sidebar-foreground/70 uppercase tracking-wider">
                    {group.title}
                  </h3>
                  <div className="space-y-1">
                    {group.items.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleMenuItemClick(item.name)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
                          item.name === selectedItem 
                            ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                            : "text-sidebar-foreground"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
          <main className="flex h-full flex-1 flex-col overflow-hidden">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
              <div className="flex items-center gap-2 px-4">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      <BreadcrumbLink href="#">Settings</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{selectedItem}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </header>
            <div 
              className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 pt-0 min-h-0"
              style={{ 
                height: maxContentHeight > 0 ? `${maxContentHeight}px` : 'auto',
                minHeight: maxContentHeight > 0 ? `${maxContentHeight}px` : 'auto'
              }}
            >
              {renderContent()}
            </div>
          </main>
        </div>
      </DialogContent>
    </Dialog>
  )
}
