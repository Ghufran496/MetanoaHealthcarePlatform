"use client"

import {
  ChevronsUpDown,
  LogOut,
  Type,
  Settings,
} from "lucide-react"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import { useTranslation } from "react-i18next";
import { SUPPORTED_LANGUAGES } from "@/constants/languages";
import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import { SettingsDialog } from "../settings/settings-dialog";
import { DynamicPreferencesDialog } from "../settings/pages/preferences/DynamicPreferencesDialog";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
    avatar: string
  }
}) {
  // Add translation hook
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();
  const { isMobile } = useSidebar();

  // Font size state
  const [fontSize, setFontSize] = useState<string>("medium");
  // Settings modal state
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Language dialog state
  const [languageDialogOpen, setLanguageDialogOpen] = useState(false);

  // Load font size from localStorage on mount
  useEffect(() => {
    const savedFontSize = localStorage.getItem("font-size");
    // Validate saved font size and default to medium if invalid
    const validFontSizes = ["small", "medium", "large", "x-large"];
    const defaultFontSize = "medium";
    
    let currentFontSize = defaultFontSize;
    
    // Only use saved font size if it's valid, otherwise force medium
    if (savedFontSize && validFontSizes.includes(savedFontSize)) {
      currentFontSize = savedFontSize;
    } else {
      // Clear any invalid localStorage value and force medium
      localStorage.removeItem("font-size");
      currentFontSize = defaultFontSize;
    }
    
    // Ensure we always start with medium if no valid preference
    if (currentFontSize !== defaultFontSize && !savedFontSize) {
      currentFontSize = defaultFontSize;
    }
    
    setFontSize(currentFontSize);
    
    // Apply font size class to body - ensure medium is always applied if no preference
    document.body.className = document.body.className.replace(/font-size-\w+/g, "");
    
    // If we're using the default (medium), ensure the class is applied
    if (currentFontSize === defaultFontSize) {
      document.body.classList.add(`font-size-${defaultFontSize}`);
    } else {
      document.body.classList.add(`font-size-${currentFontSize}`);
    }
  }, []);

  // Handle font size change
  const handleFontSizeChange = (newFontSize: string) => {
    setFontSize(newFontSize);
    localStorage.setItem("font-size", newFontSize);
    document.body.className = document.body.className.replace(/font-size-\w+/g, "");
    document.body.classList.add(`font-size-${newFontSize}`);
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };



  // Font size options
  const fontSizes = [
    { value: "small", label: "Small" },
    { value: "medium", label: "Medium" }, // Default
    { value: "large", label: "Large" },
    { value: "x-large", label: "Extra Large" },
  ];

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="rounded-lg">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.name}</span>
                  <span className="truncate text-xs">{user.email}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback className="rounded-lg">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
              
              <DropdownMenuSeparator />
              
              {/* Language Section */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-1.5 text-sm font-medium">
                  {t("menu.language", "Language")}
                </DropdownMenuLabel>
                <div className="relative group">
                  <div className="flex items-center gap-2 px-2 py-1.5">
                    <span className="text-lg">
                      {(() => {
                        const currentLang = SUPPORTED_LANGUAGES.find(lang => lang.code === i18n.language);
                        switch (currentLang?.code) {
                          case 'en': return '🇺🇸';
                          case 'ar': return '🇸🇦';
                          case 'fr': return '🇫🇷';
                          case 'es': return '🇪🇸';
                          case 'de': return '🇩🇪';
                          default: return '🌐';
                        }
                      })()}
                    </span>
                    <span className="text-sm font-medium">
                      {(() => {
                        const currentLang = SUPPORTED_LANGUAGES.find(lang => lang.code === i18n.language);
                        return currentLang?.label || "English";
                      })()}
                    </span>
                    <button
                      onClick={() => setLanguageDialogOpen(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded hover:bg-accent"
                    >
                      Change
                    </button>
                  </div>
                </div>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              {/* Font Size Switcher */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 py-1.5 text-sm font-medium">
                  {t("menu.fontSize", "Font Size")}
                </DropdownMenuLabel>
                <div className="px-2 py-1.5">
                  <ToggleGroup
                    type="single"
                    value={fontSize}
                    onValueChange={handleFontSizeChange}
                    variant="outline"
                    className="w-full"
                  >
                    {fontSizes.map((size) => (
                      <ToggleGroupItem
                        key={size.value}
                        value={size.value}
                        className="flex-1 h-8 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                      >
                        {size.value === "small" ? "S" : 
                         size.value === "medium" ? "M" : 
                         size.value === "large" ? "L" : "XL"}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              </DropdownMenuGroup>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
              <Settings />
              {t("menu.settings", "Settings")}
            </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut />
                {t("menu.logout", "Log out")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      
      {/* Settings Dialog */}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      
      {/* Language Dialog */}
      <DynamicPreferencesDialog
        type="language"
        currentValue={i18n.language || "en"}
        onSave={async (newLanguage: string) => {
          i18n.changeLanguage(newLanguage);
        }}
        open={languageDialogOpen}
        onOpenChange={setLanguageDialogOpen}
      />
    </>
  )
}
