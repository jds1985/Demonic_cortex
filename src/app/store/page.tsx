import type { Metadata } from "next";

import { HomeChrome } from "@/components/home-chrome";
import { StoreStage } from "@/components/store-stage";

export const metadata: Metadata = {
  title: "Store",
};

export default function StorePage() {
  return (
    <HomeChrome current="/store">
      <StoreStage />
    </HomeChrome>
  );
}
