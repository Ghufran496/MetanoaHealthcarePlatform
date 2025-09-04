import { WhatsApp } from "./components/whatsapp";
import { whatsappConversations, whatsappAccounts } from "./data/whatsapp-data";

/**
 * WhatsAppPage Component
 * - Uses the complete shadcn-ui mail example structure
 * - Adapted for WhatsApp conversations and messaging
 * - Includes resizable panels with proper cookie persistence
 * - Full responsive behavior with collapse/expand functionality
 */
export default function WhatsAppPage() {
  // Get layout preferences from cookies
  const getLayoutFromCookie = () => {
    if (typeof document !== 'undefined') {
      const layout = document.cookie
        .split('; ')
        .find(row => row.startsWith('react-resizable-panels:layout:whatsapp='));
      if (layout) {
        try {
          return JSON.parse(layout.split('=')[1]);
        } catch (e) {
          return undefined;
        }
      }
    }
    return undefined;
  };

  // Get collapse state from cookies
  const getCollapsedFromCookie = () => {
    if (typeof document !== 'undefined') {
      const collapsed = document.cookie
        .split('; ')
        .find(row => row.startsWith('react-resizable-panels:collapsed='));
      if (collapsed) {
        try {
          return JSON.parse(collapsed.split('=')[1]);
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  };

  const defaultLayout = getLayoutFromCookie();
  const defaultCollapsed = getCollapsedFromCookie();

  return (
    <div className="h-full">
              <WhatsApp
          conversations={whatsappConversations}
          defaultLayout={defaultLayout}
          defaultCollapsed={defaultCollapsed}
          navCollapsedSize={4}
        />
    </div>
  );
}
