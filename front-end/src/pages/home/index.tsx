import Box from "@mui/material/Box";
import { Navbar } from "../../components/Navbar";
import { FloatingBlobs } from "../../components/FloatingBlobs";
import { CTA } from "./CTA";
import { DashboardShowcase } from "./DashboardShowcase";
import { Features } from "./Features";
import { AIFeaturesShowcase } from "./AIFeaturesShowcase";
import { Footer } from "./Footer";
import { HeroSection } from "./Hero";
import { HowItWorks } from "./HowItWorks";
import { Preview } from "./Preview";
import { Testimonials } from "./Testimonials";
import { HomeThemeProvider, useHomeTheme } from "./HomeThemeContext";
import {
  COLORS,
  LIGHT_COLORS,
  lightPatternBackgroundStyle,
  patternBackgroundStyle,
} from "../../styles";

/** Subtle horizontal hairline glow separating major landing-page chapters. */
const SectionDivider = ({
  accent,
  isLight,
}: {
  accent?: string;
  isLight: boolean;
}) => {
  const leftStop =
    accent || (isLight ? "rgba(109, 40, 217, 0.2)" : "rgba(124, 77, 255, 0.28)");
  const rightStop = isLight
    ? "rgba(14, 165, 233, 0.2)"
    : "rgba(0, 229, 255, 0.25)";

  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "relative",
        zIndex: 1,
        width: "100%",
        maxWidth: "1100px",
        mx: "auto",
        height: "1px",
        background: `linear-gradient(90deg, transparent 0%, ${leftStop} 35%, ${rightStop} 65%, transparent 100%)`,
        opacity: isLight ? 0.65 : 0.7,
      }}
    />
  );
};

const HomePageContent = () => {
  const { mode, isLight } = useHomeTheme();

  return (
    <Box
      sx={{
        ...(isLight ? lightPatternBackgroundStyle : patternBackgroundStyle),
        minHeight: "100vh",
        width: "100%",
        maxWidth: "100%",
        color: isLight ? LIGHT_COLORS.textPrimary : COLORS.textPrimary,
        overflowX: "hidden",
        position: "relative",
        transition: "background-color 0.35s ease, color 0.25s ease",
      }}
    >
      {/* Multi-layered aurora spotlight, masked grid, orbital halo & grain */}
      <FloatingBlobs mode={mode} />

      <Navbar />

      <Box component="main" sx={{ position: "relative", zIndex: 1 }}>
        <HeroSection />

        <SectionDivider isLight={isLight} />
        <Features />

        <SectionDivider
          isLight={isLight}
          accent={
            isLight ? "rgba(109, 40, 217, 0.22)" : "rgba(124, 77, 255, 0.28)"
          }
        />
        <AIFeaturesShowcase />

        {/* Soft localized aurora wash framing the interactive dashboard */}
        <Box
          sx={{
            position: "relative",
            background: isLight
              ? "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(124, 77, 255, 0.06) 0%, rgba(14, 165, 233, 0.04) 45%, transparent 75%)"
              : "radial-gradient(ellipse 75% 60% at 50% 50%, rgba(124, 77, 255, 0.09) 0%, rgba(0, 229, 255, 0.04) 45%, transparent 75%)",
          }}
        >
          <SectionDivider
            isLight={isLight}
            accent={
              isLight ? "rgba(14, 165, 233, 0.22)" : "rgba(0, 229, 255, 0.26)"
            }
          />
          <DashboardShowcase />
        </Box>

        <SectionDivider isLight={isLight} />
        <HowItWorks />

        {/* Soft ambient stage for multi-device preview */}
        <Box
          sx={{
            position: "relative",
            background: isLight
              ? "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(14, 165, 233, 0.05) 0%, rgba(124, 77, 255, 0.04) 50%, transparent 78%)"
              : "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(0, 229, 255, 0.07) 0%, rgba(124, 77, 255, 0.05) 50%, transparent 78%)",
          }}
        >
          <SectionDivider
            isLight={isLight}
            accent={
              isLight ? "rgba(14, 165, 233, 0.22)" : "rgba(0, 229, 255, 0.26)"
            }
          />
          <Preview />
        </Box>

        <SectionDivider
          isLight={isLight}
          accent={
            isLight ? "rgba(219, 39, 119, 0.18)" : "rgba(255, 64, 129, 0.24)"
          }
        />
        <Testimonials />

        <SectionDivider isLight={isLight} />
        <CTA />
      </Box>

      <Footer />
    </Box>
  );
};

const HomePage = () => (
  <HomeThemeProvider>
    <HomePageContent />
  </HomeThemeProvider>
);

export default HomePage;
