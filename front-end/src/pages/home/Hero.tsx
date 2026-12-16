import React, { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Avatar,
  Badge,
  IconButton,
  TextField,
  InputAdornment,
  Chip,
  Tooltip,
} from "@mui/material";
import Grid from "@mui/material/Grid";
import { keyframes } from "@emotion/react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import SendIcon from "@mui/icons-material/Send";
import SentimentSatisfiedAltIcon from "@mui/icons-material/SentimentSatisfiedAlt";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
import AutoFixHighRoundedIcon from "@mui/icons-material/AutoFixHighRounded";
import {
  glassStyle,
  lightGlassStyle,
  COLORS,
  LIGHT_COLORS,
  GRADIENTS,
  gradientTextStyle,
} from "../../styles";
import { useNavigate } from "react-router-dom";
import { tokenKey } from "../../constants/common";
import { useHomeTheme } from "./HomeThemeContext";

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(0, 229, 255, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(0, 229, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(0, 229, 255, 0); }
`;

const bounce = keyframes`
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1.0); }
`;

/** Slow pan on the hero gradient headline. */
const shift = keyframes`
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
`;

export const HeroSection: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem(tokenKey);
  const { isLight } = useHomeTheme();
  const palette = isLight ? LIGHT_COLORS : COLORS;
  const cardGlass = isLight ? lightGlassStyle : glassStyle;

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const x = (clientX / window.innerWidth - 0.5) * 20;
    const y = (clientY / window.innerHeight - 0.5) * 20;
    setMousePos({ x, y });
  };

  return (
    <Box
      onMouseMove={handleMouseMove}
      sx={{
        minHeight: { md: "100vh" },
        display: "flex",
        alignItems: "center",
        pt: { xs: 11, md: 10 },
        pb: { xs: 5, md: 5 },
        position: "relative",
        zIndex: 1,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={{ xs: 4, md: 5 }} sx={{ alignItems: "center" }}>
          {/* Left Column */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ maxWidth: "540px" }}>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  px: 1.8,
                  py: 0.6,
                  borderRadius: "30px",
                  backgroundColor: isLight
                    ? "rgba(109, 40, 217, 0.08)"
                    : "rgba(124, 77, 255, 0.14)",
                  border: isLight
                    ? "1px solid rgba(109, 40, 217, 0.22)"
                    : "1px solid rgba(124, 77, 255, 0.38)",
                  boxShadow: isLight
                    ? "0 4px 18px rgba(109, 40, 217, 0.1)"
                    : "0 0 26px rgba(124, 77, 255, 0.22)",
                  mb: 2.2,
                }}
              >
                <CheckCircleIcon sx={{ color: palette.secondary, fontSize: 17 }} />
                <Typography
                  variant="body2"
                  sx={{
                    color: isLight ? LIGHT_COLORS.textPrimary : "#E2E8F0",
                    fontWeight: 600,
                    fontSize: "0.82rem",
                  }}
                >
                  Chats, groups, calls &amp; built-in AI — one workspace
                </Typography>
                <Chip
                  label="AI"
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    color: "#FFFFFF",
                    background: GRADIENTS.brand,
                    "& .MuiChip-label": { px: 1 },
                  }}
                />
              </Box>

              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: "2.3rem", sm: "3rem", md: "3.5rem" },
                  lineHeight: 1.08,
                  fontWeight: 800,
                  mb: 2,
                  color: palette.textPrimary,
                }}
              >
                Connect Instantly.{" "}
                <Box
                  component="span"
                  sx={{
                    ...gradientTextStyle,
                    background: GRADIENTS.brand,
                    backgroundSize: "220% 220%",
                    animation: `${shift} 9s ease infinite`,
                  }}
                >
                  Chat Without Limits.
                </Box>
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: palette.textSecondary,
                  fontSize: { xs: "0.98rem", sm: "1.08rem" },
                  lineHeight: 1.6,
                  mb: 2.25,
                }}
              >
                Real-time messaging, group channels, HD audio/video calls, and
                built-in AI—featuring live translation, unread thread summaries,
                an @ai assistant, and tone rewriting in one fast workspace.
              </Typography>

              {/* Quick AI Capability Pills */}
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  mb: 3,
                }}
              >
                {[
                  { label: "Live Translation", icon: <TranslateRoundedIcon sx={{ fontSize: 14 }} /> },
                  { label: "Catch Me Up Summaries", icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 14 }} /> },
                  { label: "@ai Assistant", icon: <AutoAwesomeRoundedIcon sx={{ fontSize: 14 }} /> },
                  { label: "Tone & Grammar Rewrite", icon: <AutoFixHighRoundedIcon sx={{ fontSize: 14 }} /> },
                ].map((item) => (
                  <Chip
                    key={item.label}
                    component="a"
                    href="#ai-features"
                    clickable
                    size="small"
                    icon={item.icon}
                    label={item.label}
                    sx={{
                      fontSize: "0.74rem",
                      fontWeight: 600,
                      textDecoration: "none",
                      color: isLight ? LIGHT_COLORS.textPrimary : "#E2E8F0",
                      backgroundColor: isLight
                        ? "rgba(255, 255, 255, 0.72)"
                        : "rgba(255, 255, 255, 0.05)",
                      border: isLight
                        ? "1px solid rgba(15, 23, 42, 0.1)"
                        : "1px solid rgba(255, 255, 255, 0.1)",
                      "& .MuiChip-icon": {
                        color: palette.secondary,
                      },
                      "&:hover": {
                        borderColor: palette.primary,
                        backgroundColor: isLight
                          ? "rgba(109, 40, 217, 0.08)"
                          : "rgba(124, 77, 255, 0.16)",
                      },
                    }}
                  />
                ))}
              </Box>

              {/* Action Buttons */}
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate(isAuthenticated ? "/chat" : "/SignUp")}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    px: 3.5,
                    py: 1.3,
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    borderRadius: "12px",
                    textTransform: "none",
                    background:
                      "linear-gradient(135deg, #7C4DFF 0%, #00E5FF 100%)",
                    boxShadow: "0 8px 25px rgba(124, 77, 255, 0.4)",
                    "&:hover": {
                      transform: "translateY(-3px) scale(1.02)",
                      boxShadow: "0 12px 30px rgba(0, 229, 255, 0.5)",
                    },
                  }}
                >
                  {isAuthenticated ? "Open Dashboard" : "Get Started Free"}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate(isAuthenticated ? "/inviteUser" : "/login")}
                  startIcon={<LoginRoundedIcon />}
                  sx={{
                    px: 3.5,
                    py: 1.3,
                    fontSize: "0.98rem",
                    fontWeight: 600,
                    borderRadius: "12px",
                    textTransform: "none",
                    borderColor: isLight
                      ? "rgba(15, 23, 42, 0.18)"
                      : "rgba(255, 255, 255, 0.18)",
                    color: palette.textPrimary,
                    backgroundColor: isLight
                      ? "rgba(255, 255, 255, 0.7)"
                      : "rgba(255, 255, 255, 0.03)",
                    backdropFilter: "blur(10px)",
                    "&:hover": {
                      borderColor: palette.secondary,
                      backgroundColor: isLight
                        ? "rgba(2, 132, 199, 0.08)"
                        : "rgba(0, 229, 255, 0.08)",
                      transform: "translateY(-2px)",
                    },
                  }}
                >
                  {isAuthenticated ? "Invite a Friend" : "Sign In"}
                </Button>
              </Box>
            </Box>
          </Grid>

          {/* Right Parallax Chat UI */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Box
              sx={{
                transform: `perspective(1000px) rotateY(${mousePos.x * -0.5}deg) rotateX(${
                  mousePos.y * 0.5
                }deg)`,
                transition: "transform 0.1s ease-out",
                position: "relative",
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  ...cardGlass,
                  p: 2.5,
                  maxWidth: "460px",
                  mx: "auto",
                  border: isLight
                    ? "1px solid rgba(15, 23, 42, 0.09)"
                    : "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: isLight
                    ? "0 24px 60px rgba(15, 23, 42, 0.12)"
                    : "0 20px 50px rgba(0, 0, 0, 0.5)",
                }}
              >
                {/* Chat Header */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    pb: 1.5,
                    mb: 2,
                    borderBottom: isLight
                      ? "1px solid rgba(15, 23, 42, 0.08)"
                      : "1px solid rgba(255, 255, 255, 0.08)",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                      variant="dot"
                      sx={{
                        "& .MuiBadge-badge": {
                          backgroundColor: palette.secondary,
                          color: palette.secondary,
                          animation: `${pulse} 2s infinite`,
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                        },
                      }}
                    >
                      <Avatar
                        alt="Sarah Jenkins"
                        src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                      />
                    </Badge>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, color: palette.textPrimary }}
                      >
                        Sarah Jenkins
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{ color: palette.secondary, fontWeight: 600 }}
                      >
                        Active now
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    {[
                      { label: "Catch Me Up", icon: <AutoAwesomeRoundedIcon fontSize="small" /> },
                      { label: "Translate", icon: <TranslateRoundedIcon fontSize="small" /> },
                      { label: "Voice call", icon: <CallRoundedIcon fontSize="small" /> },
                      { label: "Video call", icon: <VideocamRoundedIcon fontSize="small" /> },
                      { label: "More", icon: <MoreVertRoundedIcon fontSize="small" /> },
                    ].map((action) => (
                      <Tooltip key={action.label} title={action.label} arrow>
                        <IconButton
                          size="small"
                          sx={{
                            color: isLight
                              ? "rgba(15, 23, 42, 0.6)"
                              : "rgba(255,255,255,0.7)",
                            "&:hover": {
                              color: palette.textPrimary,
                              backgroundColor: isLight
                                ? "rgba(2, 132, 199, 0.1)"
                                : "rgba(0, 229, 255, 0.12)",
                            },
                          }}
                        >
                          {action.icon}
                        </IconButton>
                      </Tooltip>
                    ))}
                  </Box>
                </Box>

                {/* Messages */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <Box sx={{ alignSelf: "flex-start", maxWidth: "80%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.3,
                        px: 1.8,
                        backgroundColor: isLight
                          ? "rgba(15, 23, 42, 0.05)"
                          : "rgba(255, 255, 255, 0.08)",
                        borderRadius: "16px 16px 16px 4px",
                        color: palette.textPrimary,
                      }}
                    >
                      <Typography variant="body2">Hey 👋</Typography>
                    </Paper>
                    <Typography
                      variant="caption"
                      sx={{
                        color: palette.textSecondary,
                        fontSize: "0.7rem",
                        ml: 1,
                      }}
                    >
                      10:42 AM
                    </Typography>
                  </Box>

                  <Box sx={{ alignSelf: "flex-end", maxWidth: "80%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.3,
                        px: 1.8,
                        background:
                          "linear-gradient(135deg, #7C4DFF 0%, #651FFF 100%)",
                        borderRadius: "16px 16px 4px 16px",
                        color: "#FFF",
                        boxShadow: "0 4px 12px rgba(124, 77, 255, 0.3)",
                      }}
                    >
                      <Typography variant="body2">
                        Ready for today's meeting? 🚀
                      </Typography>
                    </Paper>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 0.5,
                        mr: 1,
                        mt: 0.25,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: palette.textSecondary,
                          fontSize: "0.7rem",
                        }}
                      >
                        10:43 AM
                      </Typography>
                      <DoneAllRoundedIcon sx={{ fontSize: 15, color: palette.secondary }} />
                    </Box>
                  </Box>

                  <Box sx={{ alignSelf: "flex-start", maxWidth: "80%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.3,
                        px: 1.8,
                        backgroundColor: isLight
                          ? "rgba(15, 23, 42, 0.05)"
                          : "rgba(255, 255, 255, 0.08)",
                        borderRadius: "16px 16px 16px 4px",
                        color: palette.textPrimary,
                      }}
                    >
                      <Typography variant="body2">Sure! Let's go 🎉</Typography>
                      <Box
                        sx={{
                          mt: 0.7,
                          pt: 0.6,
                          borderTop: isLight
                            ? "1px solid rgba(15, 23, 42, 0.08)"
                            : "1px solid rgba(255, 255, 255, 0.1)",
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.4,
                            fontSize: "0.65rem",
                            fontWeight: 700,
                            color: palette.secondary,
                          }}
                        >
                          <TranslateRoundedIcon sx={{ fontSize: 12 }} />
                          EN → BN
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: palette.textSecondary, fontSize: "0.75rem" }}
                        >
                          অবশ্যই! চলুন শুরু করি 🎉
                        </Typography>
                      </Box>
                    </Paper>
                    <Typography
                      variant="caption"
                      sx={{
                        color: palette.textSecondary,
                        fontSize: "0.7rem",
                        ml: 1,
                      }}
                    >
                      10:43 AM
                    </Typography>
                  </Box>

                  {/* Typing Indicator */}
                  <Box
                    sx={{
                      alignSelf: "flex-start",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.1,
                        px: 1.8,
                        backgroundColor: isLight
                          ? "rgba(15, 23, 42, 0.05)"
                          : "rgba(255, 255, 255, 0.05)",
                        borderRadius: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: 0.6,
                      }}
                    >
                      {[0, 0.2, 0.4].map((delay, index) => (
                        <Box
                          key={index}
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            backgroundColor: palette.secondary,
                            animation: `${bounce} 1.4s infinite ease-in-out both`,
                            animationDelay: `${delay}s`,
                          }}
                        />
                      ))}
                    </Paper>
                  </Box>
                </Box>

                <TextField
                  fullWidth
                  placeholder="Type a message..."
                  variant="outlined"
                  size="small"
                  sx={{
                    "& .MuiInputBase-input::placeholder": {
                      color: isLight
                        ? "rgba(15, 23, 42, 0.45)"
                        : "rgba(255, 255, 255, 0.5)",
                      opacity: 1,
                    },
                  }}
                  slotProps={{
                    input: {
                      sx: {
                        borderRadius: "12px",
                        backgroundColor: isLight
                          ? "rgba(241, 245, 249, 0.9)"
                          : "rgba(15, 23, 42, 0.6)",
                        color: palette.textPrimary,
                        fontSize: "0.9rem",
                        "& fieldset": {
                          borderColor: isLight
                            ? "rgba(15, 23, 42, 0.12)"
                            : "rgba(255, 255, 255, 0.1)",
                        },
                        "&:hover fieldset": {
                          borderColor: isLight
                            ? "rgba(15, 23, 42, 0.25)"
                            : "rgba(255, 255, 255, 0.2)",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: palette.primary,
                        },
                      },
                      endAdornment: (
                        <InputAdornment position="end">
                          <Tooltip title="AI Rewrite & Tone" arrow>
                            <IconButton
                              size="small"
                              sx={{ color: palette.primaryLight }}
                            >
                              <AutoFixHighRoundedIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <IconButton
                            size="small"
                            sx={{ color: palette.textSecondary }}
                          >
                            <AttachFileIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            sx={{ color: palette.textSecondary }}
                          >
                            <SentimentSatisfiedAltIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            sx={{
                              color: "#FFF",
                              backgroundColor: palette.primary,
                              "&:hover": {
                                backgroundColor: palette.primaryDark,
                              },
                              ml: 0.5,
                            }}
                          >
                            <SendIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Paper>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
