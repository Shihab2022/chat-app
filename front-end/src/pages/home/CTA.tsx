import React from "react";
import { Box, Container, Paper, Typography, Button, Stack } from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import {
  COLORS,
  LIGHT_COLORS,
  GRADIENTS,
  glassStyle,
  lightGlassStyle,
  gradientTextStyle,
} from "../../styles";
import { useNavigate } from "react-router-dom";
import { tokenKey } from "../../constants/common";
import { useHomeTheme } from "./HomeThemeContext";

export const CTA: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem(tokenKey);
  const { isLight } = useHomeTheme();
  const palette = isLight ? LIGHT_COLORS : COLORS;

  return (
    <Box sx={{ py: { xs: 6, md: 8 }, position: "relative", zIndex: 1 }}>
      <Container maxWidth="md">
        <Paper
          elevation={0}
          sx={{
            ...(isLight ? lightGlassStyle : glassStyle),
            p: { xs: 4, md: 6 },
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
            background: isLight
              ? "radial-gradient(ellipse 85% 75% at 50% 0%, rgba(124, 77, 255, 0.12) 0%, transparent 65%), radial-gradient(ellipse 75% 60% at 85% 100%, rgba(14, 165, 233, 0.10) 0%, transparent 60%), linear-gradient(160deg, rgba(255, 255, 255, 0.92) 0%, rgba(244, 247, 255, 0.88) 100%)"
              : "radial-gradient(ellipse 85% 75% at 50% 0%, rgba(124, 77, 255, 0.22) 0%, transparent 65%), radial-gradient(ellipse 75% 60% at 85% 100%, rgba(0, 229, 255, 0.14) 0%, transparent 60%), linear-gradient(160deg, rgba(14, 20, 40, 0.88) 0%, rgba(6, 9, 19, 0.92) 100%)",
            border: isLight
              ? "1px solid rgba(15, 23, 42, 0.09)"
              : "1px solid rgba(255, 255, 255, 0.12)",
            boxShadow: isLight
              ? "0 24px 60px -12px rgba(15, 23, 42, 0.12), 0 0 40px rgba(124, 77, 255, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.95)"
              : "0 24px 70px -12px rgba(2, 6, 23, 0.8), 0 0 40px rgba(124, 77, 255, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
          }}
        >
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "1.9rem", sm: "2.5rem" },
              color: palette.textPrimary,
              mb: 1.5,
            }}
          >
            Ready to start{" "}
            <Box component="span" sx={gradientTextStyle}>
              chatting?
            </Box>
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: palette.textSecondary,
              maxWidth: "480px",
              mx: "auto",
              mb: 3.5,
              fontSize: "1.02rem",
            }}
          >
            Your first conversation is seconds away.
          </Typography>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ justifyContent: "center", alignItems: "stretch" }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate(isAuthenticated ? "/chat" : "/SignUp")}
              endIcon={<ArrowForwardIcon />}
              sx={{
                px: 4.5,
                py: 1.5,
                fontSize: "1rem",
                fontWeight: 700,
                borderRadius: "12px",
                textTransform: "none",
                background: GRADIENTS.brand,
                boxShadow: "0 8px 30px rgba(0, 229, 255, 0.4)",
                "&:hover": {
                  transform: "scale(1.04)",
                  boxShadow: "0 12px 40px rgba(124, 77, 255, 0.6)",
                },
              }}
            >
              {isAuthenticated ? "Open Dashboard" : "Create Free Account"}
            </Button>

            {!isAuthenticated && (
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate("/login")}
                startIcon={<LoginRoundedIcon />}
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  borderRadius: "12px",
                  textTransform: "none",
                  color: palette.textPrimary,
                  borderColor: isLight
                    ? "rgba(15, 23, 42, 0.18)"
                    : "rgba(255, 255, 255, 0.22)",
                  "&:hover": {
                    borderColor: palette.secondary,
                    backgroundColor: isLight
                      ? "rgba(2, 132, 199, 0.08)"
                      : "rgba(0, 229, 255, 0.08)",
                    transform: "scale(1.04)",
                  },
                }}
              >
                Sign In
              </Button>
            )}
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};
