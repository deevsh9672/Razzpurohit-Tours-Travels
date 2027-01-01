import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { FaqChatbot } from "@/components/home/FaqChatbot";
import { getBrandConfig } from "@/lib/settings";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const brand = await getBrandConfig();
  return (
    <div className="flex min-h-screen flex-col">
      <Header phone={brand.phone} whatsapp={brand.whatsapp} brandName={brand.brandName} />
      <main className="flex-1">{children}</main>
      <Footer brand={brand} />
      <FloatingActions phone={brand.phone} whatsapp={brand.whatsapp} />
      <FaqChatbot phone={brand.phone} whatsapp={brand.whatsapp} />
    </div>
  );
}
