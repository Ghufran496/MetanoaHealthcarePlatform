import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { IconPlus } from "@tabler/icons-react"
import { useTranslation } from "react-i18next"

interface ClientSearchControlsProps {
  searchTerm: string;
  isSearchActive: boolean;
  onSearchChange: (value: string) => void;
  onImmediateSearch: (value: string) => void;
  onClearSearch: () => void;
  onAddClient: () => void;
}

export const ClientSearchControls = ({
  searchTerm,
  isSearchActive,
  onSearchChange,
  onImmediateSearch,
  onClearSearch,
  onAddClient
}: ClientSearchControlsProps) => {
  const { t } = useTranslation();

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  };

  // Handle Enter key press for immediate search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onImmediateSearch(searchTerm);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("clients.search.placeholder")}
            value={searchTerm}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            className="pl-8 h-9 w-[300px]"
          />
          {/* Show X button when there's text */}
          {searchTerm && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearSearch}
              className="absolute right-2 top-1/2 h-6 w-6 -translate-y-1/2 p-0 hover:bg-gray-200 hover:text-gray-800"
              title={t("clients.search.clear")}
            >
              <X className="h-4 w-4 text-gray-600" />
            </Button>
          )}
        </div>
        {/* Show search button for immediate search */}
        <Button 
          onClick={() => onImmediateSearch(searchTerm)} 
          variant="outline"
          disabled={!searchTerm.trim()}
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button onClick={onAddClient}>
          <IconPlus />
          <span className="ml-2">
            {t("clients.add_client")}
          </span>
        </Button>
      </div>
    </div>
  );
};