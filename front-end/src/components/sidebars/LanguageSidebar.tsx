import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Chip,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";

import { RootState } from "../../redux/store";
import {
  SET_AUTO_TRANSLATE_ALL_CHATS,
  SET_DEFAULT_TRANSLATION_LANG,
} from "../../redux/features/settings/settingsSlice";
import { PURPLE_PRIMARY } from "../../theme";
import { TRANSLATION_LANGUAGES } from "../../utils/translation";

interface Props {
  onBack: () => void;
}

const QUICK_LANGUAGE_CODES = ["auto", "en", "bn", "es", "fr", "hi", "ar", "ja"];

export const LanguageSidebar: React.FC<Props> = ({ onBack }) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const { defaultTranslationLang, autoTranslateAllChats } = useSelector(
    (state: RootState) => state.settings
  );

  const handleLanguageSelect = (langCode: string) => {
    dispatch(SET_DEFAULT_TRANSLATION_LANG(langCode));
    if (langCode !== "auto" && !autoTranslateAllChats) {
      dispatch(SET_AUTO_TRANSLATE_ALL_CHATS(true));
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor:
          theme.palette.mode === "dark" ? theme.palette.background.paper : "#F8F9FB",
        borderRight: `1px solid ${theme.palette.divider}`,
        overflow: "hidden",
      }}
    >
      {/* Top Header with Back Arrow */}
      <Box
        sx={{
          px: 2,
          py: 1.75,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <IconButton size="small" onClick={onBack} aria-label="Back to settings">
          <ArrowBackRoundedIcon fontSize="small" />
        </IconButton>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          Language &amp; Translation
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", p: 2.5 }}>
        <Stack spacing={2.5}>
          {/* Default Language Card */}
          <Box
            sx={{
              p: 2,
              borderRadius: "14px",
              backgroundColor:
                theme.palette.mode === "dark" ? alpha("#FFFFFF", 0.03) : "#FFFFFF",
              border: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1.25 }}>
              <TranslateRoundedIcon sx={{ fontSize: 19, color: PURPLE_PRIMARY }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Default Message Language
              </Typography>
            </Stack>

            <Typography
              variant="caption"
              sx={{ color: theme.palette.text.secondary, display: "block", mb: 1.5 }}
            >
              Auto (English ↔ Bangla) is the default. Pick any language below to
              display messages across chats in that language.
            </Typography>

            <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
              <Select
                value={defaultTranslationLang || "auto"}
                onChange={(e) => handleLanguageSelect(String(e.target.value))}
              >
                {TRANSLATION_LANGUAGES.map((lang) => (
                  <MenuItem key={lang.code} value={lang.code}>
                    {lang.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
              {QUICK_LANGUAGE_CODES.map((code) => {
                const lang = TRANSLATION_LANGUAGES.find((item) => item.code === code);
                if (!lang) return null;
                const selected = (defaultTranslationLang || "auto") === code;
                return (
                  <Chip
                    key={code}
                    label={code === "auto" ? "Auto (EN ↔ BN)" : lang.label.split(" ")[0]}
                    size="small"
                    clickable
                    onClick={() => handleLanguageSelect(code)}
                    sx={{
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      backgroundColor: selected
                        ? alpha(PURPLE_PRIMARY, 0.16)
                        : "transparent",
                      color: selected ? PURPLE_PRIMARY : theme.palette.text.secondary,
                      border: `1px solid ${
                        selected ? PURPLE_PRIMARY : theme.palette.divider
                      }`,
                    }}
                  />
                );
              })}
            </Stack>
          </Box>

          <Divider />

          {/* Auto-translate all chats toggle */}
          <Box
            sx={{
              p: 2,
              borderRadius: "14px",
              backgroundColor:
                theme.palette.mode === "dark" ? alpha("#FFFFFF", 0.03) : "#FFFFFF",
              border: `1px solid ${theme.palette.divider}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Show all messages in selected language
              </Typography>
              <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
                Automatically translates messages in every chat unless overridden
                per conversation.
              </Typography>
            </Box>
            <Switch
              checked={autoTranslateAllChats}
              onChange={(e) =>
                dispatch(SET_AUTO_TRANSLATE_ALL_CHATS(e.target.checked))
              }
            />
          </Box>
        </Stack>
      </Box>
    </Box>
  );
};

export default LanguageSidebar;
