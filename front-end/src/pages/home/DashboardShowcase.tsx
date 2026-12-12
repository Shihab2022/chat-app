import React, { useState } from "react";
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Badge,
  Chip,
  Button,
  IconButton,
  Tooltip,
  Divider,
  Stack,
} from "@mui/material";
import { motion } from "framer-motion";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import GroupsRoundedIcon from "@mui/icons-material/GroupsRounded";
import DonutLargeRoundedIcon from "@mui/icons-material/DonutLargeRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import AlternateEmailRoundedIcon from "@mui/icons-material/AlternateEmailRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import VideocamRoundedIcon from "@mui/icons-material/VideocamRounded";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import AttachFileRoundedIcon from "@mui/icons-material/AttachFileRounded";
import SentimentSatisfiedRoundedIcon from "@mui/icons-material/SentimentSatisfiedRounded";
import MicRoundedIcon from "@mui/icons-material/MicRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import PushPinRoundedIcon from "@mui/icons-material/PushPinRounded";
import PersonAddAltRoundedIcon from "@mui/icons-material/PersonAddAltRounded";
import WallpaperRoundedIcon from "@mui/icons-material/WallpaperRounded";
import { SectionTitle } from "../../components/SectionTitle";
import { COLORS, LIGHT_COLORS, GRADIENTS } from "../../styles";
import { useNavigate } from "react-router-dom";
import { tokenKey } from "../../constants/common";
import { useHomeTheme } from "./HomeThemeContext";

/** Mirrors `components/navigation/LeftNavigation.tsx` tab configuration. */
const NAV_ITEMS = [
  { id: "chats", label: "Chats", icon: ChatBubbleRoundedIcon },
  { id: "contacts", label: "Contacts", icon: PeopleAltRoundedIcon },
  { id: "groups", label: "Groups", icon: GroupsRoundedIcon },
  { id: "status", label: "Status", icon: DonutLargeRoundedIcon },
  { id: "calls", label: "Calls", icon: CallRoundedIcon },
  { id: "saved", label: "Mentions & Saved", icon: AlternateEmailRoundedIcon },
  { id: "settings", label: "Settings", icon: SettingsRoundedIcon },
];

interface ConversationRow {
  id: string;
  name: string;
  message: string;
  time: string;
  unread: number;
  online: boolean;
  color: string;
}

const CONVERSATIONS: ConversationRow[] = [
  {
    id: "sarah",
    name: "Sarah Jenkins",
    message: "Sure! Let's go 🎉",
    time: "10:43",
    unread: 0,
    online: true,
    color: "#7C4DFF",
  },
  {
    id: "design",
    name: "Design Team",
    message: "Emily: Uploaded 3 new mockups",
    time: "10:31",
    unread: 0,
    online: true,
    color: "#00E5FF",
  },
  {
    id: "alex",
    name: "Alex Rivera",
    message: "Voice message · 0:14",
    time: "09:58",
    unread: 2,
    online: false,
    color: "#FF4081",
  },
  {
    id: "frontend",
    name: "Frontend Crew",
    message: "You: Shipping the calls module today",
    time: "09:12",
    unread: 0,
    online: true,
    color: "#10B981",
  },
];

/**
 * Interactive preview of the Chatty dashboard.
 */
export const DashboardShowcase: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = !!localStorage.getItem(tokenKey);
  const [activeTab, setActiveTab] = useState("chats");
  const [activeConv, setActiveConv] = useState("sarah");
  const [activeFilter, setActiveFilter] = useState("all");
  const { isLight } = useHomeTheme();
  const palette = isLight ? LIGHT_COLORS : COLORS;

  const active = CONVERSATIONS.find((c) => c.id === activeConv) || CONVERSATIONS[0];

  return (
    <Box
      id="dashboard"
      sx={{
        minHeight: { md: "100vh" },
        display: "flex",
        alignItems: "center",
        py: { xs: 6, md: 6 },
        position: "relative",
        zIndex: 1,
      }}
    >
      <Container maxWidth="lg">
        <SectionTitle
          badge="DASHBOARD TOUR"
          title="One dashboard for"
          gradientWord="everything"
          subtitle="Chats, contacts, groups, calls, and settings in one unified view."
        />

        {/* ── Dashboard window mockup ── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Paper
            elevation={0}
            sx={{
              borderRadius: "18px",
              overflow: "hidden",
              border: isLight
                ? "1px solid rgba(15, 23, 42, 0.09)"
                : "1px solid rgba(255, 255, 255, 0.1)",
              background: isLight
                ? "linear-gradient(160deg, rgba(255, 255, 255, 0.96) 0%, rgba(248, 250, 255, 0.98) 100%)"
                : "linear-gradient(160deg, rgba(23, 30, 51, 0.96) 0%, rgba(11, 18, 36, 0.98) 100%)",
              boxShadow: isLight
                ? "0 30px 80px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(124, 77, 255, 0.08)"
                : "0 30px 80px rgba(2, 6, 23, 0.7), 0 0 0 1px rgba(124, 77, 255, 0.16)",
            }}
          >
            {/* Window chrome */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1.2,
                borderBottom: isLight
                  ? "1px solid rgba(15, 23, 42, 0.07)"
                  : "1px solid rgba(255, 255, 255, 0.07)",
                background: isLight
                  ? "rgba(15, 23, 42, 0.025)"
                  : "rgba(255, 255, 255, 0.02)",
              }}
            >
              {["#FF5F57", "#FEBC2E", "#28C840"].map((dot) => (
                <Box
                  key={dot}
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    backgroundColor: dot,
                  }}
                />
              ))}
              <Box
                sx={{
                  flex: 1,
                  mx: 2,
                  height: 24,
                  borderRadius: "8px",
                  backgroundColor: isLight
                    ? "rgba(15, 23, 42, 0.05)"
                    : "rgba(255, 255, 255, 0.04)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography variant="caption" sx={{ color: palette.textSecondary }}>
                  chatty.app/chat
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: "flex", minHeight: { xs: 360, md: 420 } }}>
              {/* ── Nav rail (LeftNavigation) ── */}
              <Box
                sx={{
                  display: { xs: "none", sm: "flex" },
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0.5,
                  width: 68,
                  flexShrink: 0,
                  py: 2,
                  px: 1,
                  borderRight: isLight
                    ? "1px solid rgba(15, 23, 42, 0.07)"
                    : "1px solid rgba(255, 255, 255, 0.07)",
                  backgroundColor: isLight
                    ? "rgba(248, 250, 252, 0.9)"
                    : "rgba(255, 255, 255, 0.02)",
                }}
              >
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: "10px",
                    background: GRADIENTS.brand,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  <ChatBubbleRoundedIcon sx={{ color: "#FFFFFF", fontSize: 18 }} />
                </Box>

                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <Tooltip key={item.id} title={item.label} placement="right" arrow>
                      <IconButton
                        onClick={() => setActiveTab(item.id)}
                        aria-label={item.label}
                        sx={{
                          width: 40,
                          height: 40,
                          position: "relative",
                          borderRadius: "12px",
                          color: isActive
                            ? "#FFFFFF"
                            : isLight
                              ? "rgba(15, 23, 42, 0.5)"
                              : "rgba(255, 255, 255, 0.45)",
                          "&:hover": {
                            color: isActive ? "#FFFFFF" : palette.textPrimary,
                          },
                        }}
                      >
                        {isActive && (
                          <Box
                            sx={{
                              position: "absolute",
                              inset: 0,
                              borderRadius: "12px",
                              background: GRADIENTS.brand,
                              boxShadow: "0 6px 18px rgba(124, 77, 255, 0.45)",
                            }}
                          />
                        )}
                        <Icon sx={{ fontSize: 20, position: "relative", zIndex: 1 }} />
                      </IconButton>
                    </Tooltip>
                  );
                })}

                <Box sx={{ mt: "auto" }}>
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      background: GRADIENTS.violet,
                      fontSize: "0.8rem",
                      fontWeight: 700,
                    }}
                  >
                    S
                  </Avatar>
                </Box>
              </Box>

              {/* ── Chats sidebar ── */}
              <Box
                sx={{
                  width: { xs: "100%", sm: 300, md: 320 },
                  flexShrink: 0,
                  display: "flex",
                  flexDirection: "column",
                  borderRight: {
                    xs: "none",
                    sm: isLight
                      ? "1px solid rgba(15, 23, 42, 0.07)"
                      : "1px solid rgba(255, 255, 255, 0.07)",
                  },
                  backgroundColor: isLight
                    ? "rgba(255, 255, 255, 0.85)"
                    : "rgba(255, 255, 255, 0.015)",
                }}
              >
                <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.5,
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, color: palette.textPrimary }}
                    >
                      Chats
                    </Typography>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <IconButton size="small" sx={{ color: palette.textSecondary }}>
                        <AddRoundedIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                      <IconButton size="small" sx={{ color: palette.textSecondary }}>
                        <MoreVertRoundedIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* Search */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      px: 1.5,
                      py: 0.8,
                      borderRadius: "10px",
                      backgroundColor: isLight
                        ? "rgba(15, 23, 42, 0.045)"
                        : "rgba(255, 255, 255, 0.05)",
                      border: isLight
                        ? "1px solid rgba(15, 23, 42, 0.08)"
                        : "1px solid rgba(255, 255, 255, 0.07)",
                      mb: 1.5,
                    }}
                  >
                    <SearchRoundedIcon
                      sx={{ fontSize: 18, color: palette.textSecondary }}
                    />
                    <Typography variant="caption" sx={{ color: palette.textSecondary }}>
                      Search or start a new chat
                    </Typography>
                  </Box>

                  {/* Filter tabs (real sidebar filters) */}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ flexWrap: "wrap", gap: 0.75 }}
                  >
                    {["all", "unread", "favourites", "groups"].map((filter) => (
                      <Chip
                        key={filter}
                        label={filter.charAt(0).toUpperCase() + filter.slice(1)}
                        size="small"
                        onClick={() => setActiveFilter(filter)}
                        sx={{
                          height: 24,
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          color:
                            activeFilter === filter
                              ? isLight
                                ? LIGHT_COLORS.primary
                                : "#FFFFFF"
                              : palette.textSecondary,
                          backgroundColor:
                            activeFilter === filter
                              ? isLight
                                ? "rgba(109, 40, 217, 0.12)"
                                : "rgba(124, 77, 255, 0.25)"
                              : isLight
                                ? "rgba(15, 23, 42, 0.05)"
                                : "rgba(255, 255, 255, 0.04)",
                          border:
                            activeFilter === filter
                              ? "1px solid rgba(124, 77, 255, 0.6)"
                              : "1px solid transparent",
                        }}
                      />
                    ))}
                  </Stack>
                </Box>

                <Divider
                  sx={{
                    borderColor: isLight
                      ? "rgba(15, 23, 42, 0.06)"
                      : "rgba(255, 255, 255, 0.06)",
                  }}
                />

                {/* Conversation list */}
                <Box sx={{ overflow: "hidden", flex: 1 }}>
                  {CONVERSATIONS.map((conv) => {
                    const isActive = activeConv === conv.id;
                    return (
                      <Box
                        key={conv.id}
                        onClick={() => setActiveConv(conv.id)}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          px: 2,
                          py: 1.4,
                          cursor: "pointer",
                          borderLeft: "3px solid",
                          borderColor: isActive ? "#7C4DFF" : "transparent",
                          backgroundColor: isActive
                            ? isLight
                              ? "rgba(124, 77, 255, 0.09)"
                              : "rgba(124, 77, 255, 0.14)"
                            : "transparent",
                          transition: "background-color 150ms ease",
                          "&:hover": {
                            backgroundColor: isLight
                              ? "rgba(15, 23, 42, 0.035)"
                              : "rgba(255, 255, 255, 0.04)",
                          },
                        }}
                      >
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                          variant="dot"
                          invisible={!conv.online}
                          sx={{
                            "& .MuiBadge-badge": {
                              backgroundColor: COLORS.success,
                              color: COLORS.success,
                              boxShadow: `0 0 0 2px ${isLight ? "#FFFFFF" : "#0B1224"}`,
                              width: 10,
                              height: 10,
                            },
                          }}
                        >
                          <Avatar
                            sx={{
                              width: 40,
                              height: 40,
                              background: `linear-gradient(135deg, ${conv.color} 0%, rgba(255,255,255,0.15) 100%)`,
                              fontWeight: 700,
                              fontSize: "0.85rem",
                            }}
                          >
                            {conv.name.charAt(0)}
                          </Avatar>
                        </Badge>

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{
                                fontWeight: 600,
                                color: palette.textPrimary,
                                fontSize: "0.85rem",
                              }}
                            >
                              {conv.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color:
                                  conv.unread > 0
                                    ? palette.secondary
                                    : palette.textSecondary,
                                fontSize: "0.68rem",
                              }}
                            >
                              {conv.time}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <Typography
                              variant="caption"
                              noWrap
                              sx={{ color: palette.textSecondary, fontSize: "0.72rem" }}
                            >
                              {conv.message}
                            </Typography>
                            {conv.unread > 0 && (
                              <Box
                                sx={{
                                  minWidth: 18,
                                  height: 18,
                                  px: 0.6,
                                  borderRadius: "9px",
                                  background: GRADIENTS.brand,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: "0.64rem",
                                  fontWeight: 700,
                                  color: "#FFFFFF",
                                }}
                              >
                                {conv.unread}
                              </Box>
                            )}
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>

                {/* Quick actions footer */}
                <Box
                  sx={{
                    display: { xs: "none", md: "flex" },
                    gap: 0.5,
                    px: 1.5,
                    py: 1,
                    borderTop: isLight
                      ? "1px solid rgba(15, 23, 42, 0.06)"
                      : "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  {[
                    { label: "New group", icon: <GroupsRoundedIcon sx={{ fontSize: 17 }} /> },
                    { label: "Invite", icon: <PersonAddAltRoundedIcon sx={{ fontSize: 17 }} /> },
                    { label: "Archived", icon: <PushPinRoundedIcon sx={{ fontSize: 17 }} /> },
                    { label: "Wallpaper", icon: <WallpaperRoundedIcon sx={{ fontSize: 17 }} /> },
                  ].map((action) => (
                    <Tooltip key={action.label} title={action.label} arrow>
                      <IconButton
                        size="small"
                        sx={{
                          color: palette.textSecondary,
                          "&:hover": { color: palette.textPrimary },
                        }}
                      >
                        {action.icon}
                      </IconButton>
                    </Tooltip>
                  ))}
                </Box>
              </Box>

              {/* ── Active chat view ── */}
              <Box
                sx={{
                  display: { xs: "none", sm: "flex" },
                  flex: 1,
                  flexDirection: "column",
                  minWidth: 0,
                }}
              >
                {/* Chat header */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: 2.5,
                    py: 1.6,
                    borderBottom: isLight
                      ? "1px solid rgba(15, 23, 42, 0.07)"
                      : "1px solid rgba(255, 255, 255, 0.07)",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar
                      sx={{
                        width: 38,
                        height: 38,
                        background: `linear-gradient(135deg, ${active.color} 0%, rgba(255,255,255,0.15) 100%)`,
                        fontWeight: 700,
                        fontSize: "0.85rem",
                      }}
                    >
                      {active.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 700, color: palette.textPrimary, fontSize: "0.9rem" }}
                      >
                        {active.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: palette.success }}>
                        online
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    {[
                      { label: "Voice call", icon: <PhoneRoundedIcon sx={{ fontSize: 18 }} /> },
                      { label: "Video call", icon: <VideocamRoundedIcon sx={{ fontSize: 18 }} /> },
                      { label: "More", icon: <MoreVertRoundedIcon sx={{ fontSize: 18 }} /> },
                    ].map((action) => (
                      <Tooltip key={action.label} title={action.label} arrow>
                        <IconButton
                          size="small"
                          sx={{
                            color: palette.textSecondary,
                            "&:hover": { color: palette.textPrimary },
                          }}
                        >
                          {action.icon}
                        </IconButton>
                      </Tooltip>
                    ))}
                  </Box>
                </Box>
                {/* Message stream */}
                <Box
                  sx={{
                    flex: 1,
                    p: 2.5,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    backgroundColor: isLight
                      ? "rgba(241, 245, 255, 0.65)"
                      : "rgba(255, 255, 255, 0.012)",
                  }}
                >
                  <Box sx={{ alignSelf: "center" }}>
                    <Chip
                      label="Today"
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: "0.66rem",
                        color: palette.textSecondary,
                        backgroundColor: isLight
                          ? "rgba(15, 23, 42, 0.06)"
                          : "rgba(255, 255, 255, 0.05)",
                      }}
                    />
                  </Box>

                  <Box sx={{ alignSelf: "flex-start", maxWidth: "72%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.4,
                        px: 1.8,
                        borderRadius: "14px 14px 14px 4px",
                        backgroundColor: isLight
                          ? "#FFFFFF"
                          : "rgba(255, 255, 255, 0.07)",
                        border: isLight
                          ? "1px solid rgba(15, 23, 42, 0.06)"
                          : "none",
                        color: palette.textPrimary,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                        Hey! Did you check the new dashboard? 👀
                      </Typography>
                    </Paper>
                    <Typography
                      variant="caption"
                      sx={{ color: palette.textSecondary, fontSize: "0.66rem", ml: 1 }}
                    >
                      10:42 AM
                    </Typography>
                  </Box>

                  <Box sx={{ alignSelf: "flex-end", maxWidth: "72%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.4,
                        px: 1.8,
                        borderRadius: "14px 14px 4px 14px",
                        background: GRADIENTS.violet,
                        color: "#FFFFFF",
                        boxShadow: "0 6px 18px rgba(124, 77, 255, 0.35)",
                      }}
                    >
                      <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                        Yes — calls, group roles and voice notes all work 🚀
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
                        sx={{ color: palette.textSecondary, fontSize: "0.66rem" }}
                      >
                        10:43 AM
                      </Typography>
                      <DoneAllRoundedIcon
                        sx={{ fontSize: 14, color: palette.secondary }}
                      />
                    </Box>
                  </Box>

                  {/* Typing indicator */}
                  <Box sx={{ alignSelf: "flex-start", maxWidth: "72%" }}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 1.2,
                        px: 1.8,
                        borderRadius: "14px",
                        backgroundColor: isLight
                          ? "#FFFFFF"
                          : "rgba(255, 255, 255, 0.05)",
                        display: "flex",
                        alignItems: "center",
                        gap: 0.6,
                      }}
                    >
                      {[0, 0.2, 0.4].map((delay, i) => (
                        <Box
                          key={i}
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            backgroundColor: palette.secondary,
                            animation: "chattyTypingDot 1.4s infinite ease-in-out both",
                            animationDelay: `${delay}s`,
                          }}
                        />
                      ))}
                    </Paper>
                  </Box>
                </Box>

                {/* Composer */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 2,
                    py: 1.5,
                    borderTop: isLight
                      ? "1px solid rgba(15, 23, 42, 0.07)"
                      : "1px solid rgba(255, 255, 255, 0.07)",
                  }}
                >
                  <IconButton size="small" sx={{ color: palette.textSecondary }}>
                    <SentimentSatisfiedRoundedIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                  <IconButton size="small" sx={{ color: palette.textSecondary }}>
                    <AttachFileRoundedIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                  <Box
                    sx={{
                      flex: 1,
                      px: 1.5,
                      py: 0.9,
                      borderRadius: "10px",
                      backgroundColor: isLight
                        ? "rgba(15, 23, 42, 0.045)"
                        : "rgba(255, 255, 255, 0.05)",
                      border: isLight
                        ? "1px solid rgba(15, 23, 42, 0.08)"
                        : "1px solid rgba(255, 255, 255, 0.07)",
                    }}
                  >
                    <Typography variant="caption" sx={{ color: palette.textSecondary }}>
                      Type a message…
                    </Typography>
                  </Box>
                  <Tooltip title="Voice note" arrow>
                    <IconButton size="small" sx={{ color: palette.textSecondary }}>
                      <MicRoundedIcon sx={{ fontSize: 20 }} />
                    </IconButton>
                  </Tooltip>
                  <IconButton
                    size="small"
                    sx={{
                      background: GRADIENTS.brand,
                      color: "#FFFFFF",
                      "&:hover": { background: GRADIENTS.brandReverse },
                    }}
                  >
                    <SendRoundedIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
              </Box>
            </Box>
          </Paper>
        </motion.div>
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate(isAuthenticated ? "/chat" : "/SignUp")}
            startIcon={<ChatBubbleRoundedIcon />}
            sx={{
              px: 4,
              py: 1.5,
              fontSize: "1rem",
              fontWeight: 700,
              borderRadius: "12px",
              textTransform: "none",
              background: GRADIENTS.brand,
              boxShadow: "0 8px 26px rgba(124, 77, 255, 0.4)",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 12px 32px rgba(0, 229, 255, 0.45)",
              },
            }}
          >
            {isAuthenticated ? "Open the dashboard" : "Create free account"}
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default DashboardShowcase;