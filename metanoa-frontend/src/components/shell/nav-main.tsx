"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

export function NavMain({
  items,
  onClientReset,
  hideClientsChevron = false,
  hideChevronTitles = [],
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[],
  onClientReset?: () => void,
  hideClientsChevron?: boolean,
  hideChevronTitles?: string[],
}) {
  // Add translation hook
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Helper function to check if a navigation item is active
  const isItemActive = (item: any) => {
    const currentPath = location.pathname;
    const itemUrl = item.url;
    
    // Check exact path match
    if (currentPath === itemUrl) {
      return true;
    }
    
    // Special cases for specific routes
    if (itemUrl === "/" && currentPath === "/") {
      return true;
    }
    if (itemUrl === "/calendar" && currentPath === "/calendar") {
      return true;
    }
    if (itemUrl === "/clients" && currentPath === "/clients") {
      return true;
    }
    if (itemUrl === "/whatsapp" && currentPath === "/whatsapp") {
      return true;
    }
    if (itemUrl === "/library" && currentPath === "/library") {
      return true;
    }
    
    return false;
  };

  // Handler for navigation with client reset logic
  const handleNavigation = (item: any) => {
    if (item.url && item.url !== "#") {
      // Reset client when leaving Clients route to avoid stale breadcrumbs
      if (onClientReset && item.url !== "/clients") {
        onClientReset();
      }
      
      // Clear selected client when navigating to clients
      if (item.url === "/clients" && onClientReset) {
        onClientReset();
      }
      
      // Prevent navigation to the same URL to avoid duplicate segments
      if (location.pathname === item.url) {
        return;
      }
      
      // Navigate to the requested URL
      navigate(item.url, { replace: true });
    }
  };
  
  return (
    <SidebarGroup>
      {/* Internationalized group label */}
      <SidebarGroupLabel>{t("sidebar.platform")}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              tooltip={t(`sidebar.${item.title.toLowerCase()}`, item.title)}
              onClick={() => handleNavigation(item)}
              data-active={isItemActive(item)}
            >
              {item.icon && <item.icon />}
              {/* Internationalized navigation item title */}
              <span>{t(`sidebar.${item.title.toLowerCase()}`, item.title)}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}
