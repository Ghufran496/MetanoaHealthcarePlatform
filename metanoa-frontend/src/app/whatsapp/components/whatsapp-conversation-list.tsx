import { ComponentProps } from "react"
import formatDistanceToNow from "date-fns/formatDistanceToNow"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { WhatsAppConversation } from "../data/whatsapp-data"
import { useWhatsApp } from "../data/use-whatsapp"

interface WhatsAppConversationListProps {
  items: WhatsAppConversation[]
}

export function WhatsAppConversationList({ items }: WhatsAppConversationListProps) {
  const [conversation, setConversation] = useWhatsApp()

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-2 p-4 pt-0 h-full">
        {items.map((item) => (
          <button
            key={item.id}
            className={cn(
              "flex flex-col items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-accent",
              conversation.selected === item.id && "bg-muted"
            )}
            onClick={() =>
              setConversation({
                ...conversation,
                selected: item.id,
              })
            }
          >
            <div className="flex w-full flex-col gap-1">
              <div className="flex items-center">
                <div className="flex items-center gap-2">
                  <div className="font-semibold">{item.name}</div>
                  {item.unreadCount > 0 && (
                    <Badge variant="secondary" className="ml-auto">
                      {item.unreadCount}
                    </Badge>
                  )}
                </div>
                <div
                  className={cn(
                    "ml-auto text-xs",
                    conversation.selected === item.id
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {formatDistanceToNow(new Date(item.timestamp), {
                    addSuffix: true,
                  })}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="line-clamp-2 text-xs text-muted-foreground">
                  {item.lastMessage}
                </div>
                {item.isOnline && (
                  <div className="flex h-2 w-2 rounded-full bg-green-600" />
                )}
              </div>
              <div className="flex items-center gap-2">
                {item.labels.map((label) => (
                  <Badge key={label} variant="outline" className="text-xs">
                    {label}
                  </Badge>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </ScrollArea>
  )
}
