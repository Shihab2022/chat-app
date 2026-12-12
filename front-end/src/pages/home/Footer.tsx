import React from "react";
import {
  Box,
  Container,
  Typography,
  IconButton,
  Divider,
  Chip,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import ForumIcon from "@mui/icons-material/Forum";
import GitHubIcon from "@mui/icons-material/GitHub";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import FiberManualRecordRoundedIcon from "@mui/icons-material/FiberManualRecordRounded";
import { COLORS, LIGHT_COLORS, GRADIENTS } from "../../styles";
import { useHomeTheme } from "./HomeThemeContext";

export const Footer: React.FC = () => {
  const { isLight } = useHomeTheme();
  const palette = isLight ? LIGHT_COLORS : COLORS;

  return (
    <Box
      component="footer"
      sx={{
        pt: { xs: 5, md: 6 },
        pb: 3,
        borderTop: isLight
          ? "1px solid rgba(15, 23, 42, 0.08)"
          : "1px solid rgba(255, 255, 255, 0.08)",
        position: "relative",
        zIndex: 1,
        background: isLight
          ? "linear-gradient(180deg, rgba(248, 250, 255, 0.35) 0%, rgba(226, 232, 240, 0.55) 100%)"
          : "linear-gradient(180deg, rgba(6, 9, 19, 0.2) 0%, rgba(3, 5, 12, 0.92) 100%)",
      }}
    >
      <Container maxWidth="lg">
        <Grid
          container
          spacing={3}
          sx={{
            mb: 5,
            justifyContent: { xs: "center", md: "space-between" },
            textAlign: { xs: "center", md: "left" },
            alignItems: { xs: "center", md: "flex-start" },
          }}
        >
          {/* Left Side: Brand Info */}
          <Grid sx={{ xs: 12, md: 7 }}>
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  background:
                    "linear-gradient(135deg, #7C4DFF 0%, #00E5FF 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 15px rgba(124, 77, 255, 0.3)",
                }}
              >
                <ForumIcon sx={{ color: "#FFFFFF", fontSize: 20 }} />
              </Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: palette.textPrimary, letterSpacing: 0.5 }}
              >
                Chatty
              </Typography>
            </Box>

            <Typography
              variant="body2"
              sx={{
                color: palette.textSecondary,
                lineHeight: 1.6,
                maxWidth: "380px",
              }}
            >
              Real-time messaging, groups, HD calls, and file sharing built for
              modern teams.
            </Typography>
          </Grid>

          {/* Right Side: Quick links + social icons */}
          <Grid
            sx={{
              xs: 12,
              md: 5,
              display: "flex",
              flexDirection: "column",
              alignItems: { xs: "flex-start", md: "flex-end" },
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                color: palette.textPrimary,
                fontWeight: 700,
                mb: 1.5,
                textAlign: { xs: "left", md: "right" },
              }}
            >
              Explore Chatty
            </Typography>

            {/* Real in-page feature anchors */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 1.5,
                mb: 3,
                justifyContent: { xs: "flex-start", md: "flex-end" },
              }}
            >
              {[
                { label: "Features", href: "#features" },
                { label: "Dashboard", href: "#dashboard" },
                { label: "How It Works", href: "#how-it-works" },
                { label: "Preview", href: "#preview" },
                { label: "Testimonials", href: "#testimonials" },
              ].map((item) => (
                <Typography
                  key={item.label}
                  component="a"
                  href={item.href}
                  variant="body2"
                  sx={{
                    color: isLight
                      ? LIGHT_COLORS.textSecondary
                      : "rgba(255, 255, 255, 0.62)",
                    textDecoration: "none",
                    fontSize: "0.82rem",
                    transition: "color 0.2s ease",
                    "&:hover": { color: palette.secondary },
                  }}
                >
                  {item.label}
                </Typography>
              ))}
            </Box>

            {/* Brand status chip */}
            <Chip
              icon={<FiberManualRecordRoundedIcon sx={{ fontSize: 10 }} />}
              label="All systems operational"
              size="small"
              sx={{
                mb: 2.5,
                color: isLight ? "#065F46" : "#A7F3D0",
                backgroundColor: isLight
                  ? "rgba(16, 185, 129, 0.12)"
                  : "rgba(16, 185, 129, 0.12)",
                border: isLight
                  ? "1px solid rgba(5, 150, 105, 0.35)"
                  : "1px solid rgba(16, 185, 129, 0.35)",
                fontWeight: 600,
                fontSize: "0.72rem",
                "& .MuiChip-icon": { color: palette.success },
              }}
            />

            <Box sx={{ display: "flex", gap: 1.5 }}>
              {[
                { icon: <TwitterIcon fontSize="small" />, link: "#" },
                { icon: <GitHubIcon fontSize="small" />, link: "#" },
                { icon: <LinkedInIcon fontSize="small" />, link: "#" },
              ].map((item, i) => (
                <IconButton
                  key={i}
                  size="small"
                  component="a"
                  href={item.link}
                  sx={{
                    color: isLight
                      ? LIGHT_COLORS.textSecondary
                      : "rgba(255, 255, 255, 0.7)",
                    backgroundColor: isLight
                      ? "rgba(15, 23, 42, 0.04)"
                      : "rgba(255, 255, 255, 0.04)",
                    border: isLight
                      ? "1px solid rgba(15, 23, 42, 0.1)"
                      : "1px solid rgba(255, 255, 255, 0.1)",
                    p: 1.2,
                    borderRadius: "12px",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      color: "#FFF",
                      background: GRADIENTS.brand,
                      borderColor: "transparent",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {item.icon}
                </IconButton>
              ))}
            </Box>
          </Grid>
        </Grid>

        <Divider
          sx={{
            borderColor: isLight
              ? "rgba(15, 23, 42, 0.08)"
              : "rgba(255, 255, 255, 0.08)",
            mb: 3,
          }}
        />

        {/* Bottom Bar */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: palette.textSecondary,
              fontWeight: 500,
            }}
          >
            © {new Date().getFullYear()} Chatty Inc. All rights reserved.
          </Typography>

          <Box sx={{ display: "flex", gap: 3 }}>
            {["Privacy Policy", "Terms of Service", "Cookie Settings"].map(
              (link) => (
                <Typography
                  key={link}
                  variant="caption"
                  sx={{
                    color: isLight
                      ? LIGHT_COLORS.textSecondary
                      : "rgba(255, 255, 255, 0.5)",
                    cursor: "pointer",
                    transition: "color 0.2s ease",
                    "&:hover": { color: palette.secondary },
                  }}
                >
                  {link}
                </Typography>
              ),
            )}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};
