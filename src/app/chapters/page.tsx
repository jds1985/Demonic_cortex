import type { Metadata } from "next";

import { ChaptersStage } from "@/components/chapters-stage";
import { HomeChrome } from "@/components/home-chrome";
import { FREE_STATUS, SOON_STATUS } from "@/lib/chapter-board";

export const metadata: Metadata = {
  title: "Chapters",
  description: `${FREE_STATUS} ${SOON_STATUS}`,
};

export default function ChaptersPage() {
  return (
    <HomeChrome current="/chapters">
      <ChaptersStage />
    </HomeChrome>
  );
}
