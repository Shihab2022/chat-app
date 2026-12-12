import React from "react";
import { Box, Typography, Chip } from "@mui/material";
import { COLORS, LIGHT_COLORS, GRADIENTS, gradientTextStyle } from "../styles";
import { useHomeTheme } from "../pages/home/HomeThemeContext";

interface SectionTitleProps {
  badge?: string;
  /** Words in this portion of the title render with the brand gradient. */
  title: string;
  /** Optional trailing text appended after {@link title} in a muted tone. */
  gradientWord?: string;
  subtitle?: string;
  center?: boolean;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  badge,
  title,
  gradientWord,
  subtitle,
  center = true,
}) => {
  const { isLight } = useHomeTheme();

  return (
    <Box
      sx={{
        textAlign: center ? "center" : "left",
        mb: { xs: 3, md: 4.5 },
        maxWidth: center ? "680px" : "100%",
        mx: center ? "auto" : 0,
      }}
    >
      {badge && (
        <Chip
          label={badge}
          size="small"
          sx={{
            mb: 1.5,
            px: 1,
            py: 0.4,
            fontWeight: 700,
            fontSize: "0.7rem",
            letterSpacing: "0.12em",
            color: isLight ? LIGHT_COLORS.primary : "#E9D5FF",
            backgroundColor: isLight
              ? "rgba(109, 40, 217, 0.08)"
              : "rgba(124, 77, 255, 0.14)",
            border: isLight
              ? "1px solid rgba(109, 40, 217, 0.24)"
              : "1px solid rgba(124, 77, 255, 0.35)",
            borderRadius: "20px",
            textTransform: "uppercase",
          }}
        />
      )}
      <Typography
        variant="h3"
        component="h2"
        sx={{
          fontSize: { xs: "1.75rem", sm: "2.15rem", md: "2.5rem" },
          fontWeight: 800,
          color: isLight ? LIGHT_COLORS.textPrimary : "#FFFFFF",
          letterSpacing: "-0.02em",
          lineHeight: 1.15,
          mb: subtitle ? 1.25 : 0,
        }}
      >
        {title}
        {gradientWord && (
          <>
            {" "}
            <Box component="span" sx={gradientTextStyle}>
              {gradientWord}
            </Box>
          </>
        )}
      </Typography>
      {subtitle && (
        <Typography
          variant="body1"
          sx={{
            color: isLight ? LIGHT_COLORS.textSecondary : COLORS.textSecondary,
            fontSize: { xs: "0.95rem", sm: "1.02rem" },
            lineHeight: 1.6,
          }}
        >
          {subtitle}
        </Typography>
      )}

      {/* Gradient underline accent */}
      <Box
        sx={{
          mt: 2,
          height: 3.5,
          width: 80,
          borderRadius: 4,
          background: GRADIENTS.brand,
          mx: center ? "auto" : 0,
          opacity: 0.9,
          boxShadow: isLight
            ? "0 4px 16px rgba(109, 40, 217, 0.3)"
            : "0 0 20px rgba(124, 77, 255, 0.6)",
        }}
      />
    </Box>
  );
};
