import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  Home as HomeIcon,
  Calendar as CalendarIcon,
  Library as LibraryIcon,
  Users as GroupIcon,
  MessageSquare,
} from "lucide-react"
import { useTranslation } from "react-i18next";
import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";

import { NavMain } from "@/components/shell/nav-main"
import { NavProjects } from "@/components/shell/nav-projects"
import { NavUser } from "@/components/shell/nav-user"
import { TeamSwitcher } from "@/components/shell/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

// This is sample data for clinics - you might want to fetch this from your API
const teamsData = [
  {
    name: "TDCC",
    logo: GalleryVerticalEnd,
    plan: "Abu Dhabi", // Consider translation if not user-generated
  },
  {
    name: "TDCC",
    logo: AudioWaveform,
    plan: "Dubai", // Consider translation if not user-generated
  },
];

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  onClientReset?: () => void;
}

export function AppSidebar({ variant = "sidebar", onClientReset, ...props }: AppSidebarProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    const fetchUserInfo = async () => {
      const token = sessionStorage.getItem("access_token");
      if (!token) return;
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/user`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const text = await res.text();
        try {
          const data = JSON.parse(text);
          setUserInfo(data);
        } catch (err) {
          console.error("JSON parse error:", err);
        }
      } catch (err) {
        setUserInfo(null);
        console.error("Fetch error:", err);
      }
    };
    fetchUserInfo();
  }, []);

  // Generate data with translations
  const translatedData = {
    teams: teamsData,
    navMain: [
      {
        title: t('sidebar.playground'),
        url: "#",
        icon: SquareTerminal,
        isActive: true,
        items: [
          {
            title: t('sidebar.history'),
            url: "#",
          },
          {
            title: t('sidebar.starred'),
            url: "#",
          },
          {
            title: t('sidebar.settings'),
            url: "#",
          },
        ],
      },
      {
        title: t('sidebar.models'),
        url: "#",
        icon: Bot,
        items: [
          {
            title: t('sidebar.genesis'),
            url: "#",
          },
          {
            title: t('sidebar.explorer'),
            url: "#",
          },
          {
            title: t('sidebar.quantum'),
            url: "#",
          },
        ],
      },
      {
        title: t('sidebar.documentation'),
        url: "#",
        icon: BookOpen,
        items: [
          {
            title: t('sidebar.introduction'),
            url: "#",
          },
          {
            title: t('sidebar.get_started'),
            url: "#",
          },
          {
            title: t('sidebar.tutorials'),
            url: "#",
          },
          {
            title: t('sidebar.changelog'),
            url: "#",
          },
        ],
      },
      {
        title: t('sidebar.settings'),
        url: "#",
        icon: Settings2,
        items: [
          {
            title: t('sidebar.general'),
            url: "#",
          },
          {
            title: t('sidebar.team'),
            url: "#",
          },
          {
            title: t('sidebar.billing'),
            url: "#",
          },
          {
            title: t('sidebar.limits'),
            url: "#",
          },
        ],
      },
      {
        title: t('sidebar.clients'),
        url: "#clients",
        icon: Settings2,
      },
      {
        title: t('sidebar.library'),
        url: "#library",
        icon: LibraryIcon,
      },
    ],
    projects: [
      {
        name: t('sidebar.design_engineering'),
        url: "#",
        icon: Frame,
      },
      {
        name: t('sidebar.sales_marketing'),
        url: "#",
        icon: PieChart,
      },
      {
        name: t('sidebar.travel'),
        url: "#",
        icon: Map,
      },
    ],
  };

  // Create user data from AuthContext
  const userData = user ? {
    name: user.name || user.email?.split('@')[0] || 'User',
    email: user.email || '',
    avatar: user.avatar || '',
  } : {
    name: 'User',
    email: '',
    avatar: '',
  };

  return (
    <Sidebar collapsible="icon" variant={variant} {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={translatedData.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={[
            // Add Home
            {
              title: t('sidebar.home'),
              url: "/",
              icon: HomeIcon,
            },
            // Add Calendar
            {
              title: t('sidebar.calendar'),
              url: "/calendar",
              icon: CalendarIcon,
            },
            // All other items except Playground, Models, Documentation, Settings
            ...translatedData.navMain
              .filter(item => ![t('sidebar.playground'), t('sidebar.models'), t('sidebar.documentation'), t('sidebar.settings')].includes(item.title) && item.title !== t('sidebar.clients') && item.title !== t('sidebar.library')),
            // Clients (with group icon)
            {
              title: t('sidebar.clients'),
              url: "/clients",
              icon: GroupIcon,
            },
            // WhatsApp below Clients
            {
              title: t('sidebar.whatsapp'),
              url: "/whatsapp",
              icon: MessageSquare,
            },
            // Library below WhatsApp (conditionally rendered)
            ...(userInfo?.role_id === 1
              ? [{
                  title: t('sidebar.library'),
                  url: "/dashboard/workspaces",
                  icon: LibraryIcon,
                }]
              : []),
          ]}
          onClientReset={onClientReset}
          hideClientsChevron={true}
          hideChevronTitles={[t('sidebar.home'), t('sidebar.calendar'), t('sidebar.whatsapp'), t('sidebar.library')]}
        />
        {/* Duplicate Platform menu section below for demo/testing (full list) */}
        {/**
        <NavMain items={translatedData.navMain} onMenuClick={onMenuClick} />
        <NavProjects projects={translatedData.projects} />
        */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
