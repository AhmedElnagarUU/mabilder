// What a page shows while it loads: its real title, and grey shapes where its parts will be.
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ShopPage } from "./shop-page";
import { panel } from "./styles";

function Bar({ className }: { className: string }) {
  return <span className={`block rounded-full bg-white/[0.07] ${className}`} />;
}

function Box({ className }: { className: string }) {
  return <span className={`block rounded-xl bg-white/[0.06] ${className}`} />;
}

function repeat(count: number, draw: (index: number) => ReactNode): ReactNode[] {
  return Array.from({ length: count }, (_, index) => draw(index));
}

// Without a title the page's own title is not known yet, such as one with the store's name in it.
export function LoadingPage({ title, subtitle, children }: { title?: string; subtitle?: string; children: ReactNode }) {
  const t = useTranslations("shop.common");

  return (
    <ShopPage title={title ?? <Bar className="h-8 w-52 animate-pulse" />} subtitle={subtitle}>
      <div role="status" aria-label={t("loading")} className="animate-pulse">
        {children}
      </div>
    </ShopPage>
  );
}

function Chips({ count }: { count: number }) {
  return <div className="flex gap-2 overflow-hidden pb-1">{repeat(count, (index) => <Bar key={index} className="h-11 w-24 shrink-0" />)}</div>;
}

const nameWidths = ["w-2/5", "w-1/2", "w-3/5"];

// tabs: the row above the list on a phone.
export function ProductsShape({ tabs = false }: { tabs?: boolean }) {
  return (
    <div className="space-y-2">
      {tabs ? <Bar className="mb-4 h-13 md:hidden" /> : null}
      {repeat(6, (index) => (
        <div key={index} className={`${panel} flex items-center gap-3 p-3`}>
          <Box className="h-20 w-20 shrink-0" />
          <div className="min-w-0 flex-1 space-y-3">
            <Bar className={`h-3.5 ${nameWidths[index % 3]}`} />
            <Bar className="h-3 w-1/4" />
            <Bar className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrdersShape() {
  return (
    <div className="space-y-3">
      <Chips count={5} />
      {repeat(4, (index) => (
        <div key={index} className={`${panel} space-y-4`}>
          <div className="flex justify-between gap-4">
            <Bar className={`h-4 ${nameWidths[index % 3]}`} />
            <Bar className="h-4 w-20" />
          </div>
          <Bar className="h-3 w-1/3" />
          <Box className="h-11 w-40" />
        </div>
      ))}
    </div>
  );
}

export function RowsShape() {
  return (
    <div className="space-y-3">
      <Bar className="mb-4 h-3.5 w-2/3 max-w-md" />
      {repeat(4, (index) => (
        <div key={index} className={`${panel} flex items-center gap-4`}>
          <Box className="h-12 w-12 shrink-0" />
          <div className="min-w-0 flex-1 space-y-3">
            <Bar className={`h-3.5 ${nameWidths[index % 3]}`} />
            <Bar className="h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FormShape({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`space-y-6 ${wide ? "" : "max-w-xl"}`}>
      {repeat(5, (index) => (
        <div key={index} className="space-y-2.5">
          <Bar className="h-3.5 w-32" />
          <Box className={index === 0 ? "h-28" : "h-12"} />
        </div>
      ))}
    </div>
  );
}

export function HomeShape() {
  return (
    <div className="space-y-4">
      <div className={`${panel} space-y-4 p-5`}>
        <Bar className="h-5 w-1/2" />
        <Bar className="h-3.5 w-3/4" />
        <Box className="h-12" />
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {repeat(3, (index) => (
          <div key={index} className={`${panel} space-y-4 max-sm:p-3`}>
            <Bar className="h-3 w-2/3" />
            <Bar className="h-6 w-8" />
          </div>
        ))}
      </div>
      <div className={`${panel} flex items-center gap-4`}>
        <Box className="h-6 w-6 shrink-0" />
        <Bar className="h-3.5 w-1/2" />
      </div>
      <Bar className="h-5 w-36" />
      {repeat(3, (index) => (
        <Box key={index} className="h-[4.5rem]" />
      ))}
    </div>
  );
}

export function StoreShape() {
  return (
    <div className="max-w-xl space-y-4">
      <Box className="h-24" />
      <Box className="h-72" />
      <div className={`${panel} space-y-6`}>
        {repeat(6, (index) => (
          <div key={index} className="flex items-center gap-4">
            <Box className="h-6 w-6 shrink-0" />
            <div className="flex-1 space-y-2.5">
              <Bar className="h-3.5 w-1/3" />
              <Bar className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ThemesShape() {
  return (
    <div className="space-y-6">
      <Box className="h-28" />
      <Chips count={4} />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">
        {repeat(8, (index) => (
          <div key={index} className="space-y-3">
            <Box className="aspect-[9/16]" />
            <Bar className="h-3.5 w-1/2" />
            <Bar className="h-3 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PicturesShape() {
  return (
    <div className="space-y-4">
      <Box className="h-12" />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-2">
        {repeat(24, (index) => (
          <Box key={index} className="aspect-square rounded-2xl!" />
        ))}
      </div>
    </div>
  );
}

export function AgentShape() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
      <Box className="h-32 lg:col-span-2" />
      <Box className="h-96" />
      <div className="space-y-4">
        <Box className="h-24" />
        <Box className="h-40" />
      </div>
    </div>
  );
}

// Customize fills the screen: its top bar, its list, and the store beside it.
export function EditorShape() {
  const t = useTranslations("shop.common");

  return (
    <div role="status" aria-label={t("loading")} className="flex h-dvh animate-pulse flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-3">
        <Box className="h-11 w-11 rounded-full!" />
        <Bar className="h-11 w-28" />
      </div>
      <div className="flex min-h-0 flex-1 gap-4 p-4">
        <div className="hidden w-[360px] shrink-0 space-y-3 lg:block">
          {repeat(7, (index) => (
            <Box key={index} className="h-14" />
          ))}
        </div>
        <Box className="h-full flex-1" />
      </div>
    </div>
  );
}
