import React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { COLUMN_WIDTHS } from "@/components/datatable/data-table-columns"
import { ThreeDotsMenu } from "@/components/three-dots-menu/three-dots-menu"
import { formatDate } from "@/lib/utils"

interface Client {
  id: number;
  mrn: string;
  name: string;
  age: number | null;
  dob: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  metadata: any;
}

export const transformClientsToTableData = (clients: Client[]) => {
  return clients.map(client => ({
    id: client.id,
    name: client.name,
    mrn: client.mrn,
    age: client.age?.toString() || 'N/A',
    gender: client.gender || 'N/A',
    phone: client.phone || 'N/A',
    email: client.email || 'N/A',
    originalData: client
  }));
};

export type TransformedClient = ReturnType<typeof transformClientsToTableData>[0];

/**
 * Hook to create client table columns with optional view functionality
 * @param onView - Callback function to handle client view action (same as row click)
 * @param onDelete - Callback function to handle client delete action
 */
export const useClientColumns = (onView?: (client: any) => void, onDelete?: (clientId: string) => Promise<boolean>): ColumnDef<TransformedClient>[] => {
  const { t } = useTranslation();

  const columns: ColumnDef<TransformedClient>[] = [
    {
      accessorKey: "name",
      header: t("clients.columns.name"),
    },
    {
      accessorKey: "mrn",
      header: t("clients.columns.mrn"),
    },
    {
      accessorKey: "age",
      header: t("clients.columns.age"),
    },

    {
      accessorKey: "gender",
      header: t("clients.columns.gender"),
      cell: ({ row }) => {
        const gender = row.getValue("gender") as string;
        return (
          <span className="text-sm">{gender}</span>
        );
      },
    },
    {
      accessorKey: "phone",
      header: t("clients.columns.phone"),
    },
    {
      accessorKey: "email",
      header: t("clients.columns.email"),
    },
    {
      id: "actions",
      header: ({ column }) => (
        <div className="text-right">{t("clients.columns.actions")}</div>
      ),
      cell: ({ row }) => {
        const client = row.original;

        // Handle view action from three dots menu - same behavior as row click
        const handleView = (itemId: string) => {
          if (onView) {
            // Pass the client data with id for API calls, similar to row click
            onView({
              ...client,
              id: client.id
            });
          }
        };

        const handleDelete = async (itemId: string) => {
          if (onDelete) {
            try {
              await onDelete(itemId);
            } catch (error) {
              console.error('Error deleting client:', error);
              // The error will be handled by the delete confirmation hook
              throw error;
            }
          }
        };

        return (
          <div className="flex justify-end w-full">
            <ThreeDotsMenu
              itemId={client.id.toString()}
              onView={handleView}
              onDelete={handleDelete}
              showView={true}
              showEdit={false}
              showDelete={true}
              className="flex justify-end"
              deleteConfirmationTitle="Delete Client"
              deleteConfirmationDescription="Are you sure you want to delete this client? This action cannot be undone."
              deleteItemName="client"
            />
          </div>
        );
      },
    },
  ];

  return columns;
};