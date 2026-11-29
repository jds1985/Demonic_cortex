import type { Metadata } from "next";

import { CharactersStage } from "@/components/characters-stage";
import { HomeChrome } from "@/components/home-chrome";

export const metadata: Metadata = {
  title: "Characters",
  description: "Rayne, Heaven, Lou, and Duke.",
};

export default function CharactersPage() {
  return (
    <HomeChrome current="/characters">
      <CharactersStage />
    </HomeChrome>
  );
}
