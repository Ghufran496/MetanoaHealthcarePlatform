"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconGripVertical,
  IconLayoutColumns,
  IconPlus,
  IconSearch,
} from "@tabler/icons-react"
import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  Row,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { useTranslation } from "react-i18next";

// Generic interfaces for reusability
export interface DataTableConfig<TData> {
  enableSelection?: boolean
  enableDragAndDrop?: boolean
  enableColumnVisibility?: boolean
  enablePagination?: boolean
  enableTabs?: boolean
  enableSearch?: boolean
  enableColumnSizing?: boolean // New option for width control
  initialPageSize?: number
  tabs?: TabConfig[]
  className?: string
  searchPlaceholder?: string
  searchableColumns?: string[]
  actions?: {
    onAdd?: () => void
    addButtonText?: string
    customActions?: React.ReactNode
    showAddButton?: boolean
  }
}

export interface TabConfig {
  value: string
  label: string
  badge?: number
  content?: React.ReactNode
}

interface DataTableProps<TData> {
  data: TData[]
  columns: ColumnDef<TData>[]
  config?: DataTableConfig<TData>
  onDataChange?: (data: TData[]) => void
  getRowId?: (row: TData) => string
  onRowClick?: (row: TData) => void
  initialSorting?: SortingState
}

// Draggable row component - generic
function DraggableRow<TData>({ 
  row, 
  getRowId,
  onRowClick
}: { 
  row: Row<TData>
  getRowId: (original: TData) => string
  onRowClick?: (row: TData) => void
}) {
  const rowId = getRowId(row.original)
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: rowId,
  })

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="data-table-row relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 cursor-pointer"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        const actionsArea = target.closest('[data-column-id="actions"]');
        if (actionsArea) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        
        setTimeout(() => {
          onRowClick?.(row.original);
        }, 50);
      }}
    >
      {row.getVisibleCells().map((cell, index) => (
        <TableCell 
          key={cell.id}
          className={index === 0 ? "pl-6" : index === row.getVisibleCells().length - 1 ? "pr-6" : ""}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}

// Main reusable DataTable component
export function DataTable<TData>({
  data: initialData,
  columns: initialColumns,
  config = {},
  onDataChange,
  getRowId = (row: any) => row.id?.toString() || Math.random().toString(),
  onRowClick,
  initialSorting = [],
}: DataTableProps<TData>) {
  // Add translation hook
  const { t } = useTranslation();
  
  const {
    enableSelection = true,
    enableDragAndDrop = false,
    enableColumnVisibility = false,
    enablePagination = true,
    enableTabs = false,
    enableSearch = true,
    enableColumnSizing = false, // New option for width control
    initialPageSize = 10,
    tabs = [],
    className,
    searchPlaceholder = "Search...",
    searchableColumns,
    actions,
  } = config

  const [data, setData] = React.useState(() => Array.isArray(initialData) ? initialData : [])
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting)
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: initialPageSize,
  })
  const [activeTab, setActiveTab] = React.useState(tabs[0]?.value || "main")
  
  const sortableId = React.useId()
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  // Build columns with optional selection and drag handle
  const columns = React.useMemo(() => {
    const cols: ColumnDef<TData>[] = []

    // Add drag handle column if enabled
    if (enableDragAndDrop) {
      cols.push({
        id: "drag",
        header: () => null,
        size: 40,
        cell: ({ row }) => {
          const rowId = getRowId(row.original)
          const { attributes, listeners } = useSortable({ id: rowId })
          
          return (
            <Button
              {...attributes}
              {...listeners}
              variant="ghost"
              size="icon"
              className="text-muted-foreground size-7 hover:bg-transparent"
            >
              <IconGripVertical className="text-muted-foreground size-3" />
              <span className="sr-only">Drag to reorder</span>
            </Button>
          )
        },
      })
    }

    // Add selection column if enabled
    if (enableSelection) {
      cols.push({
        id: "select",
        size: 40,
        header: ({ table }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected()
                  ? true
                  : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label={t("datatable.select_all")}
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label={t("datatable.select_row")}
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      })
    }

    // Add the provided columns - ensure initialColumns is an array
    if (Array.isArray(initialColumns)) {
      cols.push(...initialColumns)
    }

    return cols
  }, [initialColumns, enableSelection, enableDragAndDrop, getRowId, t])

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => Array.isArray(data) ? data.map((item) => getRowId(item)) : [],
    [data, getRowId]
  )

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter: enableSearch ? globalFilter : undefined,
      pagination: enablePagination ? pagination : undefined,
    },
    getRowId: (row) => getRowId(row),
    enableRowSelection: enableSelection,
    onRowSelectionChange: enableSelection ? setRowSelection : undefined,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: enableSearch ? setGlobalFilter : undefined,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: enablePagination ? setPagination : undefined,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    globalFilterFn: "includesString",
  })

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setData((currentData) => {
        const oldIndex = dataIds.indexOf(active.id)
        const newIndex = dataIds.indexOf(over.id)
        const newData = arrayMove(currentData, oldIndex, newIndex)
        onDataChange?.(newData)
        return newData
      })
    }
  }

  // Update data when initialData changes
  React.useEffect(() => {
    setData(Array.isArray(initialData) ? initialData : [])
  }, [initialData])

  const TableContent = () => (
    <>
      <div className="data-table-container overflow-x-auto rounded-lg border">
        {enableDragAndDrop ? (
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            <Table className={className}>
              <TableHeader className="bg-muted sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header, index) => (
                      <TableHead 
                        key={header.id} 
                        colSpan={header.colSpan}
                        style={enableColumnSizing ? { width: `${header.getSize()}px` } : undefined}
                        className={index === 0 ? "pl-6" : index === headerGroup.headers.length - 1 ? "pr-6" : ""}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows && table.getRowModel().rows.length > 0 ? (
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow key={getRowId(row.original)} row={row} getRowId={getRowId} onRowClick={onRowClick} />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      {/* Internationalized no results text */}
                      {t("datatable.no_results")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        ) : (
          <Table className={className}>
            <TableHeader className="bg-muted sticky top-0 z-10">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header, index) => (
                    <TableHead 
                      key={header.id} 
                      colSpan={header.colSpan}
                      style={enableColumnSizing ? { width: `${header.getSize()}px` } : undefined}
                      className={index === 0 ? "pl-6" : index === headerGroup.headers.length - 1 ? "pr-6" : ""}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows && table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={getRowId(row.original)}
                    data-state={row.getIsSelected() && "selected"}
                    className="data-table-row relative z-0 cursor-pointer"
                    onClick={(e) => {
                      // Check if the click target is within the actions column
                      const target = e.target as HTMLElement;
                      const actionsCell = target.closest('[data-column-id="actions"]');
                      if (actionsCell) {
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                      }
                      
                      // Add small delay to prevent race condition
                      setTimeout(() => {
                        onRowClick?.(row.original);
                      }, 50);
                    }}
                  >
                    {row.getVisibleCells().map((cell, index) => (
                      <TableCell 
                        key={cell.id}
                        className={index === 0 ? "pl-6" : index === row.getVisibleCells().length - 1 ? "pr-6" : ""}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    {/* Internationalized no results text */}
                    {t("datatable.no_results")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {enablePagination && (
        <div className="flex items-center justify-between mt-4">
          {enableSelection && (
            <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
              {/* Internationalized selection text */}
              {t("datatable.rows_selected", {
                selected: table.getFilteredSelectedRowModel().rows.length,
                total: table.getFilteredRowModel().rows.length
              })}
            </div>
          )}
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              {/* Internationalized rows per page label */}
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                {t("datatable.rows_per_page")}
              </Label>
              <Select
                value={`${table.getState().pagination?.pageSize}`}
                onValueChange={(value) => table.setPageSize(Number(value))}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue placeholder={table.getState().pagination?.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              {/* Internationalized page info */}
              {t("datatable.page_info", {
                current: (table.getState().pagination?.pageIndex ?? 0) + 1,
                total: table.getPageCount()
              })}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                {/* Internationalized screen reader text */}
                <span className="sr-only">{t("datatable.go_to_first_page")}</span>
                <IconChevronsLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                {/* Internationalized screen reader text */}
                <span className="sr-only">{t("datatable.go_to_previous_page")}</span>
                <IconChevronLeft />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                {/* Internationalized screen reader text */}
                <span className="sr-only">{t("datatable.go_to_next_page")}</span>
                <IconChevronRight />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                {/* Internationalized screen reader text */}
                <span className="sr-only">{t("datatable.go_to_last_page")}</span>
                <IconChevronsRight />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )

  if (!enableTabs || tabs.length === 0) {
    // Check if any controls are enabled
    const hasControls = enableSearch || enableColumnVisibility || actions?.customActions || (actions?.onAdd && actions?.showAddButton !== false)
    
    return (
      <div className={`w-full flex-col justify-start ${hasControls ? 'gap-6' : ''}`}>
        {hasControls && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              {enableSearch && (
                <div className="relative">
                  <IconSearch className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={searchPlaceholder}
                    value={globalFilter ?? ""}
                    onChange={(event) => setGlobalFilter(event.target.value)}
                    className="pl-8 h-8 w-[200px] lg:w-[300px]"
                  />
                </div>
              )}
              {enableColumnVisibility && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <IconLayoutColumns />
                      {/* Internationalized customize columns text */}
                      <span className="hidden lg:inline">{t("datatable.customize_columns")}</span>
                      <span className="lg:hidden">{t("datatable.columns")}</span>
                      <IconChevronDown />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    {table
                      .getAllColumns()
                      .filter(
                        (column) =>
                          typeof column.accessorFn !== "undefined" &&
                          column.getCanHide()
                      )
                      .map((column) => (
                        <DropdownMenuCheckboxItem
                          key={column.id}
                          className="capitalize"
                          checked={column.getIsVisible()}
                          onCheckedChange={(value) =>
                            column.toggleVisibility(!!value)
                          }
                        >
                          {column.id}
                        </DropdownMenuCheckboxItem>
                      ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {actions?.customActions}
            </div>
            <div className="flex items-center gap-2">
              {actions?.onAdd && actions?.showAddButton !== false && (
                <Button variant="default" size="sm" onClick={actions.onAdd}>
                  <IconPlus />
                  <span className="ml-2">
                    {actions.addButtonText || t("table.add_button")}
                  </span>
                </Button>
              )}
            </div>
          </div>
        )}
        <div className={`relative flex flex-col ${hasControls ? 'gap-4' : ''}`}>
          <TableContent />
        </div>
      </div>
    )
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full flex-col justify-start gap-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <TabsList className="**:data-[slot=badge]:bg-muted-foreground/30 **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
                {tab.badge && <Badge variant="secondary">{tab.badge}</Badge>}
              </TabsTrigger>
            ))}
          </TabsList>
          {enableSearch && (
            <div className="relative">
              <IconSearch className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                value={globalFilter ?? ""}
                onChange={(event) => setGlobalFilter(event.target.value)}
                className="pl-8 h-8 w-[200px] lg:w-[300px]"
              />
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {enableColumnVisibility && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <IconLayoutColumns />
                  {/* Internationalized customize columns text */}
                  <span className="hidden lg:inline">{t("datatable.customize_columns")}</span>
                  <span className="lg:hidden">{t("datatable.columns")}</span>
                  <IconChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide()
                  )
                  .map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {actions?.onAdd && actions?.showAddButton !== false && (
            <Button variant="default" size="sm" onClick={actions.onAdd}>
              <IconPlus />
              <span className="ml-2">
                {actions.addButtonText || t("table.add_button")}
              </span>
            </Button>
          )}
          {actions?.customActions}
        </div>
      </div>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.value}
          value={tab.value}
          className="relative flex flex-col gap-4"
        >
          {tab.value === tabs[0]?.value ? <TableContent /> : tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}