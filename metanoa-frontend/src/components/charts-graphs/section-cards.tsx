import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useTranslation } from "react-i18next";

export function SectionCards() {
  // Add translation hook
  const { t } = useTranslation();
  return (
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs sm:grid-cols-2 lg:grid-cols-4">
      <Card className="@container/card">
        <CardHeader>
          {/* Internationalized card description */}
          <CardDescription>{t("charts.cards.total_revenue.title")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            $1,250.00
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +12.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {/* Internationalized trending text */}
            {t("charts.cards.total_revenue.trending")} <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            {/* Internationalized footer text */}
            {t("charts.cards.total_revenue.footer")}
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          {/* Internationalized card description */}
          <CardDescription>{t("charts.cards.new_customers.title")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            1,234
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingDown />
              -20%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {/* Internationalized trending text */}
            {t("charts.cards.new_customers.trending")} <IconTrendingDown className="size-4" />
          </div>
          <div className="text-muted-foreground">
            {/* Internationalized footer text */}
            {t("charts.cards.new_customers.footer")}
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          {/* Internationalized card description */}
          <CardDescription>{t("charts.cards.active_accounts.title")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            45,678
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +12.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {/* Internationalized trending text */}
            {t("charts.cards.active_accounts.trending")} <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            {/* Internationalized footer text */}
            {t("charts.cards.active_accounts.footer")}
          </div>
        </CardFooter>
      </Card>
      <Card className="@container/card">
        <CardHeader>
          {/* Internationalized card description */}
          <CardDescription>{t("charts.cards.growth_rate.title")}</CardDescription>
          <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
            4.5%
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <IconTrendingUp />
              +4.5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="flex-col items-start gap-1.5 text-sm">
          <div className="line-clamp-1 flex gap-2 font-medium">
            {/* Internationalized trending text */}
            {t("charts.cards.growth_rate.trending")} <IconTrendingUp className="size-4" />
          </div>
          <div className="text-muted-foreground">
            {/* Internationalized footer text */}
            {t("charts.cards.growth_rate.footer")}
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
