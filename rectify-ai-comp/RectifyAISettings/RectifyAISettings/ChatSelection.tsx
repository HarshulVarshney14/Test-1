import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Button,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  TextField,
  Tabs,
  Tab,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  LinearProgress,
} from "@mui/material";
// <-- import FlipMove
import FlipMove from "react-flip-move";

interface Chat {
  id: string;
  name: string;
  notify?: string;
}
interface Props {
  chats: Chat[];
  enabled: Array<string>;
  onToggle: (chatId: string) => void;
  onSave: () => void;
  chatSelectorLoader: boolean;
}

export default function ChatSelector({
  chats,
  enabled,
  onToggle,
  onSave,
  chatSelectorLoader,
}: Props) {
  const [search, setSearch] = useState("");
  const [tabIndex, setTabIndex] = useState(0);
  const [allGroupsChecked, setAllGroupsChecked] = useState(false);
  const [allChatsChecked, setAllChatsChecked] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { groups, dms } = useMemo(() => {
    const term = search.toLowerCase().trim();
    const filtered = term
      ? chats.filter((c) => c.name.toLowerCase().includes(term))
      : [...chats];
    filtered.sort((a, b) => a.name.localeCompare(b.name));
    return {
      groups: filtered.filter((c) => c.id.endsWith("@g.us")),
      dms: filtered.filter((c) => !c.id.endsWith("@g.us")),
    };
  }, [chats, search]);

  // helper to put enabled first, then alphabetical
  const sortWithEnabledFirst = (list: Chat[]) => {
    return [...list].sort((a, b) => {
      const aEnabled = enabled.includes(a.id) ? 0 : 1;
      const bEnabled = enabled.includes(b.id) ? 0 : 1;
      if (aEnabled !== bEnabled) return aEnabled - bEnabled;
      return a.name.localeCompare(b.name);
    });
  };
  useEffect(() => {
    const groupIds = groups.map((g) => g.id);
    const dmIds = dms.map((d) => d.id);

    setAllGroupsChecked(groupIds.every((id) => enabled.includes(id)));
    setAllChatsChecked([...dmIds].every((id) => enabled.includes(id)));
  }, [enabled, groups, dms]);

  const sortedGroups = sortWithEnabledFirst(groups);
  const allGroupsChat: Chat = {
    id: "all-groups",
    name: "All Groups",
    // Add other required fields if any
  };
  sortedGroups.unshift(allGroupsChat);
  const allChasts: Chat = {
    id: "all-chats",
    name: "All chats",
    // Add other required fields if any
  };

  const sortedDms = sortWithEnabledFirst(dms);
  sortedDms.unshift(allChasts);

  const handleLargecaseChekbox = (chat: string) => {
    if (chat === "all-chats") {
      setAllChatsChecked(!allChatsChecked);
    } else if (chat === "all-groups") {
      setAllGroupsChecked(!allGroupsChecked);
    }
    onToggle(chat);
  };
  const handleLargecaseDailog = () => {
    if (allChatsChecked || allGroupsChecked) {
      setConfirmOpen(true);
    } else {
      onSave(); // directly save if no large case checkbox is checked
    }
  };
  if (search.length > 0) {
    sortedDms.shift();
    sortedGroups.shift();
  }

  return (
    <>
      {chatSelectorLoader && <LinearProgress />}

      <TextField
        fullWidth
        placeholder="Search chats"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="small"
        variant="outlined"
        sx={{
          mb: 1,
          marginTop: "1rem",
          "& input::placeholder": { opacity: 1 },
        }}
      />

      <Tabs
        value={tabIndex}
        onChange={(_, idx) => setTabIndex(idx)}
        variant="fullWidth"
        sx={{
          mb: 1,
          "& .MuiTab-root": {
            textTransform: "capitalize",
          },
        }}
      >
        <Tab label={`Groups (${groups.length})`} />
        <Tab label={`Direct Messages (${dms.length})`} />
      </Tabs>

      {tabIndex === 0 && (
        <Box sx={{ maxHeight: 190, overflowY: "auto", mb: 1 }}>
          <List dense disablePadding>
            {/* Wrap in FlipMove to animate re‐ordering */}
            <FlipMove enterAnimation="fade" leaveAnimation="fade">
              {sortedGroups.length > 0 ? (
                sortedGroups.map((chat, i) => (
                  <ListItem key={chat.id}>
                    <ListItemText primary={chat.name} secondary={chat.notify} />
                    {i === 0 && (
                      <Checkbox
                        edge="end"
                        checked={allGroupsChecked || enabled.includes(chat.id)}
                        onChange={() => handleLargecaseChekbox(chat.id)}
                        size="small"
                      />
                    )}
                    {i > 0 && (
                      <Checkbox
                        edge="end"
                        checked={enabled.includes(chat.id)}
                        onChange={() => onToggle(chat.id)}
                        size="small"
                      />
                    )}
                  </ListItem>
                ))
              ) : (
                <ListItem key="no-groups">
                  <ListItemText primary="No groups found" />
                </ListItem>
              )}
            </FlipMove>
          </List>
        </Box>
      )}

      {tabIndex === 1 && (
        <Box sx={{ maxHeight: 190, overflowY: "auto", mb: 1 }}>
          <List dense disablePadding>
            {/* Wrap in FlipMove to animate re‐ordering */}
            <FlipMove enterAnimation="fade" leaveAnimation="fade">
              {sortedDms.length > 0 ? (
                sortedDms.map((chat, i) => (
                  <ListItem key={chat.id}>
                    <ListItemText primary={chat.name} secondary={chat.notify} />
                    {i === 0 && (
                      <Checkbox
                        edge="end"
                        checked={allChatsChecked || enabled.includes(chat.id)}
                        onChange={() => handleLargecaseChekbox(chat.id)}
                        size="small"
                      />
                    )}
                    {i > 0 && (
                      <Checkbox
                        edge="end"
                        checked={enabled.includes(chat.id)}
                        onChange={() => onToggle(chat.id)}
                        size="small"
                      />
                    )}
                  </ListItem>
                ))
              ) : (
                <ListItem key="no-dms">
                  <ListItemText primary="No DMs found" />
                </ListItem>
              )}
            </FlipMove>
          </List>
        </Box>
      )}

      <Box textAlign="right" mt={1}>
        <Button
          variant="contained"
          size="small"
          onClick={() => handleLargecaseDailog()}
          disabled={chatSelectorLoader}
        >
          Save
        </Button>
      </Box>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm Save</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to save the all selected chats?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirmOpen(false);
              onSave(); // final save happens here
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
