import EditIcon from "@mui/icons-material/Edit";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import InsertEmoticonIcon from "@mui/icons-material/InsertEmoticon";
import ReplyAllIcon from "@mui/icons-material/ReplyAll";
import DeleteIcon from "@mui/icons-material/Delete";
import ReplyIcon from "@mui/icons-material/Reply";
import TranslateRoundedIcon from "@mui/icons-material/TranslateRounded";
export const moreActionsConfig = [
  {
    id: 1,
    title: "Reply",
    icon: <ReplyIcon />,
  },
  {
    id: 2,
    title: "Translate",
    icon: <TranslateRoundedIcon />,
  },
  {
    id: 34442,
    title: "Copy",
    icon: <ContentCopyIcon />,
  },

  {
    id: 3341,
    title: "React",
    icon: <InsertEmoticonIcon />,
  },
  {
    id: 134,
    title: "Forward",
    icon: <ReplyAllIcon />,
  },
];
export const moreActionsConfigMyActions = [
  ...moreActionsConfig,
  {
    id: 34442,
    title: "Edit",
    icon: <EditIcon />,
  },
  {
    id: 1444,
    title: "Delete",
    icon: <DeleteIcon />,
  },
];
