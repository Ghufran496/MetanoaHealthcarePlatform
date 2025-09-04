import { MessageSquare, Archive } from "lucide-react"
import conversationsData from './whatsapp-conversations.json'
import messagesData from './whatsapp-messages.json'
import accountsData from './whatsapp-accounts.json'

// WhatsApp conversation interface
export interface WhatsAppConversation {
  id: string
  name: string
  phone: string
  lastMessage: string
  timestamp: string
  unreadCount: number
  isOnline: boolean
  avatar?: string
  labels: string[]
  status: "active" | "archived" | "blocked"
}

// WhatsApp message interface
export interface WhatsAppMessage {
  id: string
  conversationId: string
  content: string
  timestamp: string
  isFromMe: boolean
  messageType: "text" | "image" | "video" | "audio" | "document"
  status: "sent" | "delivered" | "read"
  replyTo?: {
    id: string
    content: string
    sender: string
  }
}

// WhatsApp account interface
export interface WhatsAppAccount {
  label: string
  phone: string
  icon: string
  isActive: boolean
}

// Import data from JSON files
export const whatsappConversations: WhatsAppConversation[] = conversationsData
export const whatsappMessages: WhatsAppMessage[] = messagesData
export const whatsappAccounts: WhatsAppAccount[] = accountsData

// Navigation links for WhatsApp
export const whatsappNavLinks = [
  {
    title: "Chats",
    label: whatsappConversations.length.toString(),
    icon: MessageSquare,
    variant: "default" as const
  },
  {
    title: "Archived",
    label: "",
    icon: Archive,
    variant: "ghost" as const
  },
  {
    title: "Starred",
    label: "5",
    icon: MessageSquare,
    variant: "ghost" as const
  }
]
