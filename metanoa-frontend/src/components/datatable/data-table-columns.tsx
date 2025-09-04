import { ColumnDef } from "@tanstack/react-table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react"
import { useTranslation } from "react-i18next";
import { formatDate, formatTimeOnly, formatDateTime } from "@/lib/utils"
import { TFunction } from "i18next"

// Common status cell renderer that can be reused
export const StatusCell = ({ status }: { status: string }) => {
  // Add translation hook
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-2">
      {status === "Done" || status === "Completed" ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          {/* Internationalized status text */}
          <span className="text-sm">{t(`table.status.${status.toLowerCase().replace(' ', '_')}`, status)}</span>
        </div>
      ) : status === "In Progress" ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          {/* Internationalized status text */}
          <span className="text-sm">{t("table.status.in_progress", status)}</span>
        </div>
      ) : status === "Not Started" || status === "Pending" ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
          {/* Internationalized status text */}
          <span className="text-sm">{t(`table.status.${status.toLowerCase().replace(' ', '_')}`, status)}</span>
        </div>
      ) : status === "Signed" ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          {/* Internationalized status text */}
          <span className="text-sm text-green-700 font-medium">{t(`assessments.status.${status.toLowerCase()}`, status)}</span>
        </div>
      ) : status === "Not Signed" ? (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
          {/* Internationalized status text */}
          <span className="text-sm text-amber-700 font-medium">{t(`assessments.status.not_signed`, status)}</span>
        </div>
      ) : (
        <span className="text-sm">{status}</span>
      )}
    </div>
  )
}

// Common actions column that can be reused
export const ActionsCell = ({ row }: { row: any }) => {
  // Add translation hook
  const { t } = useTranslation();
  const handleView = () => {
    // Handle view action
  }

  const handleEdit = () => {
    // Handle edit action
  }

  const handleDelete = () => {
    // Handle delete action
  }

  return (
    <div className="flex justify-end w-full">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleView}>
            <Eye className="mr-2 h-4 w-4" />
            {/* Internationalized action text */}
            {t("table.actions.view")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            {/* Internationalized action text */}
            {t("table.actions.edit")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDelete} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" />
            {/* Internationalized action text */}
            {t("table.actions.delete")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// Common reviewer cell renderer
export const ReviewerCell = ({ reviewer }: { reviewer: string }) => {
  // Add translation hook
  const { t } = useTranslation();
  return reviewer === "Assign reviewer" ? (
    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
      {/* Internationalized reviewer placeholder */}
      {t("table.reviewer.assign")}
    </button>
  ) : (
    <span className="text-sm">{reviewer}</span>
  )
}

// Helper function to create common table configuration
export const createTableConfig = (options: {
  onAdd?: () => void
  addButtonText?: string
  enableSelection?: boolean
  enableDragAndDrop?: boolean
  enableColumnVisibility?: boolean
  enablePagination?: boolean
  enableSearch?: boolean
  enableColumnSizing?: boolean // New option for width control
  initialPageSize?: number
  className?: string
  showAddButton?: boolean
  searchPlaceholder?: string
  searchableColumns?: string[]
  t?: TFunction
}) => {
  return {
    enableSelection: options.enableSelection ?? true,
    enableDragAndDrop: options.enableDragAndDrop ?? true,
    enableColumnVisibility: options.enableColumnVisibility ?? false,
    enablePagination: options.enablePagination ?? true,
    enableSearch: options.enableSearch ?? true,
    enableColumnSizing: options.enableColumnSizing ?? false, // Default to false for backwards compatibility
    initialPageSize: options.initialPageSize ?? 10,
    className: options.className,
    searchPlaceholder: options.searchPlaceholder ?? (options.t ? options.t("table.search_placeholder") : "Search..."),
    searchableColumns: options.searchableColumns,
    actions: {
      onAdd: options.onAdd,
      addButtonText: options.addButtonText ?? (options.t ? options.t("table.add_button") : "Add"),
      showAddButton: options.showAddButton ?? true,
    },
  }
}

// Global column width defaults (percentage-based for responsiveness)
export const COLUMN_WIDTHS = {
  name: "50%",     // Increased by 100% for better readability
  date: "10%",     // Reduced to accommodate name column
  status: "8%",    // Reduced to accommodate name column
  score: "6%",     // Reduced to accommodate name column
  target: "6%",    // Reduced to accommodate name column
  limit: "6%",     // Reduced to accommodate name column
  reviewer: "10%", // Reduced to accommodate name column
  actions: "4%",   // Reduced to accommodate name column
  type: "12%",     // Reduced to accommodate name column
  description: "15%", // Reduced to accommodate name column
} as const

// Helper function to parse percentage string to number
const parseSize = (size: string): number => {
  const match = size.match(/^(\d+)%$/);
  return match ? parseInt(match[1]) : 100; // Convert percentage to number for TanStack
}

// Helper function to create name column
export const createNameColumn = <TData,>(
  accessorKey: string = "header",
  header: string = "Name",
  size?: string,
  t?: TFunction
): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.name;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    accessorKey,
    header: t ? t("table.columns.name", header) : header,
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
  }
}

// Helper function to create date column
export const createDateColumn = <TData,>(
  accessorKey: string = "type",
  header: string = "Date",
  size?: string,
  t?: TFunction,
  options: { timeOnly?: boolean; enableSorting?: boolean } = {}
): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.date;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    accessorKey,
    header: t ? t("table.columns.date", header) : header,
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    enableSorting: options.enableSorting ?? true, // Enable sorting by default
    cell: ({ row }: { row: any }) => {
      const dateValue = row.getValue(accessorKey) as string;
      // Use appropriate format based on options
      const formattedDate = options.timeOnly
        ? formatTimeOnly(dateValue)
        : formatDateTime(dateValue); // Use date+time format for regular date columns
      return <span className="text-right">{formattedDate}</span>;
    },
  }
}

// Helper function to create score/target column
export const createScoreColumn = <TData,>(
  accessorKey: string = "target",
  header: string = "Score",
  size?: string,
  t?: TFunction
): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.score;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    accessorKey,
    header: t ? t("table.columns.score", header) : header,
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
  }
}

// Helper function to create status column
export const createStatusColumn = <TData,>(
  accessorKey: string = "status",
  size?: string,
  t?: TFunction
): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.status;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    accessorKey,
    header: t ? t("table.columns.status", "Status") : "Status",
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    cell: ({ row }: { row: any }) => {
      const status = row.getValue(accessorKey) as string;
      return <StatusCell status={status} />;
    },
  }
}

// Helper function to create actions column
export const createActionsColumn = <TData,>(size?: string, t?: TFunction): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.actions;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    id: "actions",
    header: ({ column }) => (
      <div className="text-right">{t ? t("table.actions.header") : "Actions"}</div>
    ),
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    cell: ({ row }: { row: any }) => (
      <div data-column-id="actions" className="text-right">
        <ActionsCell row={row} />
      </div>
    ),
  };
}

// Helper function to create compact actions column
export const createCompactActionsColumn = <TData,>(t?: TFunction): ColumnDef<TData> => {
  return {
    id: "actions",
    header: ({ column }) => (
      <div className="text-right">{t ? t("table.actions.header") : "Actions"}</div>
    ),
    size: 35, // Fixed pixel width for actions (proportional to 4% width)
    minSize: 35,
    maxSize: 35,
    cell: ({ row }: { row: any }) => (
      <div data-column-id="actions" className="text-right">
        <ActionsCell row={row} />
      </div>
    ),
  };
}

// Helper function to create reviewer column
export const createReviewerColumn = <TData,>(
  accessorKey: string = "reviewer",
  size?: string,
  t?: TFunction
): ColumnDef<TData> => {
  const defaultSize = COLUMN_WIDTHS.reviewer;
  const actualSize = size || defaultSize; // Use custom size if provided, otherwise default
  return {
    accessorKey,
    header: t ? t("table.columns.reviewer", "Reviewer") : "Reviewer",
    size: parseSize(actualSize),
    minSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    maxSize: parseSize(actualSize), // Fixed: Use actualSize instead of defaultSize
    cell: ({ row }: { row: any }) => {
      const reviewer = row.getValue(accessorKey) as string;
      return <ReviewerCell reviewer={reviewer} />;
    },
  }
} 