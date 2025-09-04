"use client"

import * as React from "react"
import {
  MessageSquare,
  Archive,
  Trash2,
  Search,
  Filter,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { Separator } from "@/components/ui/separator"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { TooltipProvider } from "@/components/ui/tooltip"
import { WhatsAppConversationDisplay } from "./whatsapp-conversation-display"
import { WhatsAppConversationList } from "./whatsapp-conversation-list"
import { WhatsAppNav } from "./whatsapp-nav"
import { type WhatsAppConversation, whatsappConversations, whatsappAccounts, whatsappNavLinks } from "../data/whatsapp-data"
import { useWhatsApp } from "../data/use-whatsapp"

interface WhatsAppProps {
  conversations: WhatsAppConversation[]
  defaultLayout: number[] | undefined
  defaultCollapsed?: boolean
  navCollapsedSize: number
}

export function WhatsApp({
  conversations,
  defaultLayout = [20, 32, 48],
  defaultCollapsed = false,
  navCollapsedSize,
}: WhatsAppProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed)
  const [conversation] = useWhatsApp()

  return (
    <TooltipProvider delayDuration={0}>
      <ResizablePanelGroup
        direction="horizontal"
        onLayout={(sizes: number[]) => {
          document.cookie = `react-resizable-panels:layout:whatsapp=${JSON.stringify(
            sizes
          )}`
        }}
        className="h-full items-stretch"
      >
        <ResizablePanel
          defaultSize={defaultLayout[0]}
          collapsedSize={navCollapsedSize}
          collapsible={true}
          minSize={15}
          maxSize={20}
          onCollapse={() => {
            setIsCollapsed(true)
            document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
              true
            )}`
          }}
          onResize={() => {
            setIsCollapsed(false)
            document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
              false
            )}`
          }}
          className={cn(
            isCollapsed &&
              "min-w-[50px] transition-all duration-300 ease-in-out"
          )}
        >

          <WhatsAppNav
            isCollapsed={isCollapsed}
            links={whatsappNavLinks}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={defaultLayout[1]} minSize={30} className="flex flex-col">
          <Tabs defaultValue="all" className="flex flex-col h-full">
            {/* Tabs Header - Fixed Height */}
            <div className="flex-shrink-0 flex items-center px-4 py-2">
              <h1 className="text-xl font-bold">WhatsApp</h1>
              <TabsList className="ml-auto">
                <TabsTrigger
                  value="all"
                  className="text-zinc-600 dark:text-zinc-200"
                >
                  All chats
                </TabsTrigger>
                <TabsTrigger
                  value="unread"
                  className="text-zinc-600 dark:text-zinc-200"
                >
                  Unread
                </TabsTrigger>
              </TabsList>
            </div>
            <Separator />
            {/* Search Bar - Fixed Height */}
            <div className="flex-shrink-0 bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <form>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search conversations..." className="pl-8" />
                </div>
              </form>
            </div>
            {/* Content - Scrollable */}
            <TabsContent value="all" className="m-0 flex-1 min-h-0">
              <WhatsAppConversationList items={conversations} />
            </TabsContent>
            <TabsContent value="unread" className="m-0 flex-1 min-h-0">
              <WhatsAppConversationList items={conversations.filter((item) => item.unreadCount > 0)} />
            </TabsContent>
          </Tabs>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={defaultLayout[2]} minSize={30} className="flex flex-col">
          <WhatsAppConversationDisplay
            conversation={conversations.find((item) => item.id === conversation.selected) || null}
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </TooltipProvider>
  )
}
