import type { Wedding } from "@/lib/types";
import { songFor, themeById } from "@/lib/themes";
import AfterFirstScreen from "./AfterFirstScreen";
import ThemeRoot from "./ThemeRoot";
import Celebration from "./Celebration";
import Envelope from "./Envelope";
import FloatingControls from "./FloatingControls";
import { MusicProvider } from "./MusicProvider";
import Navbar from "./Navbar";
import OpeningShowcase from "./OpeningShowcase";
import Petals from "./Petals";
import StageInvitation from "./stage/StageInvitation";
import SceneInvitation from "./scene/SceneInvitation";
import WorldInvitation from "./world/WorldInvitation";
import Sparkles from "./Sparkles";
import Providers from "./Providers";
import { WeddingProvider } from "./WeddingContext";
import Countdown from "./sections/Countdown";
import Events from "./sections/Events";
import Family from "./sections/Family";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import Story from "./sections/Story";
import Venue from "./sections/Venue";

/** One complete invitation, in the couple's theme. `demo` (the /demo/ pages) adds Softmond's two bars: see ThemeRoot. */
export default function Invitation({ wedding, demo = false }: { wedding: Wedding; demo?: boolean }) {
  const theme = themeById(wedding.theme) ?? themeById("royal-palace")!;
  const stage = theme.art.layout.page === "stage";
  const scene = theme.art.scene;
  return (
    <WeddingProvider wedding={wedding} demo={demo}>
      <ThemeRoot themeId={theme.id} color={wedding.color} demo={demo}>
        <Providers>
          <MusicProvider track={wedding.music ?? songFor(theme)}>
            <Envelope />
            {theme.art.world ? (
              <>
                <Navbar />
                <WorldInvitation />
              </>
            ) : scene ? (
              /* First Dance and the devotional designs; petals fall only where the scene is a painting */
              <>
                {scene.kind === "painting" && (
                  <AfterFirstScreen>
                    <Petals count={14} />
                  </AfterFirstScreen>
                )}
                <Navbar />
                <SceneInvitation />
              </>
            ) : stage ? (
              /* Crimson Stage: its own modern page — no falling petals, full-screen chapters */
              <>
                {/* a light twinkle over the whole page */}
                <AfterFirstScreen>
                  <Sparkles count={24} mobileCount={14} tones={["white", "rose", "white", "gold"]} className="ambient-glitter fixed inset-0 z-30" />
                </AfterFirstScreen>
                <Navbar />
                <StageInvitation />
              </>
            ) : (
              <>
                <AfterFirstScreen>
                  <Petals />
                  {/* Rose Velvet: a light glitter that twinkles over the whole page */}
                  {theme.art.layout.skin === "velvet" && <Sparkles count={28} mobileCount={16} className="ambient-glitter fixed inset-0 z-30" />}
                </AfterFirstScreen>
                <Navbar />
                <main>
                  <Hero />
                  <Countdown />
                  <OpeningShowcase />
                  <Story />
                  <Events />
                  <Family />
                  <Venue />
                </main>
                <Footer />
              </>
            )}
            <FloatingControls />
            <Celebration />
          </MusicProvider>
        </Providers>
      </ThemeRoot>
    </WeddingProvider>
  );
}
