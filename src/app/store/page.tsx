import type { Metadata } from "next";

import { HomeChrome } from "@/components/home-chrome";

export const metadata: Metadata = {
  title: "Store",
};

export default function StorePage() {
  return (
    <HomeChrome current="/store" title="Store · Demonic Cortex">
      <div className="home-notice">
        <h2>Store</h2>
        <p>The store is coming soon. Nothing is for sale yet, and this site does not take payment.</p>
      </div>
    </HomeChrome>
  );
}
