import { atom, useAtom } from "jotai"

import { WhatsAppConversation, whatsappConversations } from "./whatsapp-data"

type Config = {
  selected: WhatsAppConversation["id"] | null
}

const configAtom = atom<Config>({
  selected: whatsappConversations[0].id,
})

export function useWhatsApp() {
  return useAtom(configAtom)
}
