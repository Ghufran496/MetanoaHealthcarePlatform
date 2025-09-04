import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface ClientPaginationProps {
  pagination: PaginationInfo | null;
  currentPage: number;
  onPageChange: (newPage: number) => void;
  isLoading?: boolean;
}

export const ClientPagination = ({
  pagination,
  currentPage,
  onPageChange,
  isLoading = false
}: ClientPaginationProps) => {
  if (!pagination) return null;

  // Ensure pagination state is consistent
  const displayPage = Math.min(Math.max(1, currentPage), pagination.totalPages);
  const hasNext = displayPage < pagination.totalPages;
  const hasPrev = displayPage > 1;

  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-muted-foreground">
        Page {displayPage} of {pagination.totalPages} {" "}
        ({pagination.totalCount} total clients)
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const newPage = Math.max(1, displayPage - 1);
            onPageChange(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' }); // Smooth scroll to top
          }}
          disabled={!hasPrev || isLoading}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const newPage = Math.min(pagination.totalPages, displayPage + 1);
            onPageChange(newPage);
            window.scrollTo({ top: 0, behavior: 'smooth' }); // Smooth scroll to top
          }}
          disabled={!hasNext || isLoading}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}; 