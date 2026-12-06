import { useState } from "react";
import { campuses, scenarios } from "./data";
import type { AssetEdit, FinanceSettings } from "./simulation";

export type Order = {
  asset: string;
  site: string;
  title: string;
  inspection: string;
  cause: string;
  cost: number;
  recoverable: number;
  priority: string;
  state: string;
};
export type Orders = Record<string, Order>;
export function seedOrders(): Orders {
  return Object.fromEntries(
    campuses.flatMap((c) =>
      c.tasks.map((t) => {
        const asset = c.assets.find((a) => a.id === t.asset)!;
        const scenario = scenarios.find((s) => s.id === asset.scenario)!;
        return [
          asset.id,
          {
            ...t,
            site: c.id,
            inspection: scenario.inspection,
            cause: scenario.cause,
          },
        ];
      }),
    ),
  );
}

export function useSession() {
  const [orders, setOrders] = useState(seedOrders);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [edits, setEdits] = useState<Record<string, AssetEdit>>({});
  const [settings, setSettings] = useState<Record<string, FinanceSettings>>({});
  return {
    orders,
    selected,
    edits,
    settings,
    saveOrder: (order: Order) =>
      setOrders((previous) => ({ ...previous, [order.asset]: order })),
    select: (site: string, id: string) =>
      setSelected((previous) =>
        previous[site] === id ? previous : { ...previous, [site]: id },
      ),
    edit: (id: string, patch: Partial<AssetEdit>) =>
      setEdits((previous) => ({
        ...previous,
        [id]: { ...previous[id], ...patch },
      })),
    configure: (site: string, next: FinanceSettings) =>
      setSettings((previous) => ({ ...previous, [site]: next })),
  };
}
export type Session = ReturnType<typeof useSession>;
