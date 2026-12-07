import type { Wedding } from "@/lib/types";
import { songFor, themeById } from "@/lib/themes";
import ThemeRoot from "./ThemeRoot";
import Celebration from "./Celebration";
import Envelope from "./Envelope";
import FloatingControls from "./FloatingControls";
import { MusicProvider } from "./MusicProvider";
import Navbar from "./Navbar";
import Petals from "./Petals";
import Providers from "./Providers";
import { WeddingProvider } from "./WeddingContext";
import Countdown from "./sections/Countdown";
import Events from "./sections/Events";
import Family from "./sections/Family";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import Story from "./sections/Story";
import Venue from "./sections/Venue";

/** One complete invitation, in the couple's theme. `demo` adds a small "order this design" pill. */
export default function Invitation({ wedding, demo = false }: { wedding: Wedding; demo?: boolean }) {
  const theme = themeById(wedding.theme) ?? themeById("royal-palace")!;
  return (
    <WeddingProvider wedding={wedding}>
      <ThemeRoot themeId={theme.id} color={wedding.color} demo={demo}>
        <Providers>
          <MusicProvider track={wedding.music ?? songFor(theme)}>
            <Envelope />
            <Petals />
            <Navbar />
            <main>
              <Hero />
              <Countdown />
              <Story />
              <Events />
              <Family />
              <Venue />
            </main>
            <Footer />
            <FloatingControls />
            <Celebration />
          </MusicProvider>
        </Providers>
      </ThemeRoot>
    </WeddingProvider>
  );
}
