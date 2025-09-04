import React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import GoalProgress from "./goal-progress";

/**
 * DashboardTab
 * - Implements the same proven grid pattern as overview tab
 * - Shows 1, 2, 3, 4 card layout for dashboard content
 */
export default function DashboardTab({ clientId }: { clientId?: number }) {
  const { t } = useTranslation();
  return (
    // Using the proven pattern from goals dialog: separate grid containers for each row
    <div className="w-full min-w-0 space-y-6">
      {/* Row 1: Two equal width cards - Goal Progress + 1 blank card */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
        <GoalProgress clientId={clientId} />
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 1</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Two equal width cards - using goals dialog pattern */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-2 gap-6 w-full min-h-0">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 2</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 3</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Three equal width cards - using goals dialog pattern */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-3 gap-6 w-full min-h-0">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 4</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 5</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 6</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Four equal width cards - using goals dialog pattern */}
      <div className="!grid !grid-cols-1 lg:!grid-cols-2 xl:!grid-cols-4 gap-6 w-full min-h-0">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 7</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 8</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 9</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Card 10</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


