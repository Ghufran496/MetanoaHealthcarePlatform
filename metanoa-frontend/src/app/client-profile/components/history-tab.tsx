import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/datatable/data-table";
import { createDateColumn, createNameColumn, createTableConfig, COLUMN_WIDTHS } from "@/components/datatable/data-table-columns";

interface HistoryTabProps {
  clientId?: number | null;
}

interface HistoryItem {
  id: string | number;
  name: string;
  updatedAt: string; // ISO date string
}

/**
 * HistoryTab
 * - Renders a table with Name and Last Updated columns
 * - Includes a primary Add button, mirroring the Sessions pattern
 */
export default function HistoryTab({ clientId }: HistoryTabProps) {
  const { t } = useTranslation();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const columns: ColumnDef<HistoryItem>[] = [
    createNameColumn<HistoryItem>("name", t('clientProfile.history.columns.name')),
    createDateColumn<HistoryItem>("updatedAt", t('clientProfile.history.columns.lastUpdated')),
  ];

  const fetchHistory = async () => {
    if (!clientId) {
      setItems([]);
      return;
    }
    try {
      setIsLoading(true);
      setError(null);
      // Static rows per requirements; replace with API when available
      const names: string[] = [
        "Sensory Processing Assessment",
        "Motor Skills & Coordination",
        "Communication & Language Development",
        "Social Skills & Peer Interaction",
        "Behavioral & Emotional Regulation",
        "Learning & Academic Readiness",
        "Family & Home Environment",
        "Previous Therapy Interventions",
        "Current Support Strategies"
      ];
      const now = Date.now();
      const mock: HistoryItem[] = names.map((n, idx) => ({
        id: idx + 1,
        name: n,
        // Stagger last updated for visual variety
        updatedAt: new Date(now - idx * 36_00_000).toISOString(),
      }));
      setItems(mock);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('clientProfile.history.error', { error: String(e) }));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [clientId]);

  const handleAdd = () => {
    // Placeholder add handler; open Add dialog when implemented
    // Handle add history action
  };

  return (
    <div className="w-full max-w-full pb-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xl font-semibold">{t('clientProfile.history.title')}</h4>
        <Button 
          disabled={true}
          onClick={handleAdd}
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('clientProfile.history.addEntry')}
        </Button>
      </div>

      {isLoading && (
        <div className="text-center py-4">{t('clientProfile.history.loading')}</div>
      )}

      {error && (
        <div className="text-red-600 text-center py-4">{t('clientProfile.history.error', { error })}</div>
      )}

      {!isLoading && !error && (
        <DataTable
          data={items}
          columns={columns}
          config={createTableConfig({
            onAdd: handleAdd,
            addButtonText: "Add Entry",
            enableSelection: false,
            enableDragAndDrop: false,
            showAddButton: false,
            enableSearch: false,
            enablePagination: false,
          })}
        />
      )}
    </div>
  );
}


