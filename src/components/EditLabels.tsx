import React, { useState, useEffect, useRef } from "react";
import EdiText from "react-editext";
import styled from "styled-components";
import * as API from "../api/personal_ai";
import { useSnackbar } from "notistack";
import { apihandler, apihandlerForPersonas } from "../utils/ApiHandler";
import { createUseStyles } from "react-jss";
import LabelImportantIcon from "@mui/icons-material/LabelImportant";
interface EditLabelsProps {
  onLabelSave?: (label: string, chatId: string) => void;
  getCurrentChatId?: () => string | null;
}

const StyledEdiText = styled(EdiText)`
  button {
    border-radius: 5px;
    transition: all 0.2s ease-in-out;
  }
  button[editext="edit-button"] {
    color: #000;
    width: 2rem;
    height: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
   background: #fff !important
  }

  button[editext="save-button"] {
    color: green;
    width: 2rem;
    height: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff !important
  }
  button[editext="cancel-button"] {
    color: red;
    width: 2rem;
    height: 2rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff !important
  }
  input,textarea {
    font-weight: bold;
    border-radius: 5px;
    border: 1px solid #444;
    padding: 5px 8px;
  background: #fff !important;
  color: #000 !important;

  }

  div[editext="view-container"],
  div[editext="edit-container"] {
    margin-top: 5px;
    color: #fff !important
  }
  .edit-wrapper {
    position: relative;
    width: fit-content; /* or 100% if needed */
  }

  .suggestion-list {
    position: absolute;
    top: 100%; /* ⬅ directly below input */
    left: 0;
    width: 100%;
    margin-top: 4px;
    z-index: 1000;

    background: #fff;
    border: 1px solid #ccc;
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .suggestion-list li {
    padding: 6px 10px;
    cursor: pointer;
  }

  .suggestion-list li:hover {
    background: #f2f2f2;
  }

`;
const useStyles = createUseStyles({
  labelList: {
    position: "absolute",
    top: "100%",
    left: 0,
    width: "100%", // Adjusted to full width of wrapper
    marginTop: "8px",
    zIndex: 1000,
    border: "1px solid #4a82e1",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
    backgroundColor: "var(--rectify-bg-primary, #ffffff)",
    maxHeight: "14rem",
    overflowY: "auto",
    "&::-webkit-scrollbar": {
      width: "6px",
    },
    "&::-webkit-scrollbar-track": {
      background: "#f1f1f1",
      borderRadius: "10px",
    },
    "&::-webkit-scrollbar-thumb": {
      background: "#c1c1c1",
      borderRadius: "10px",
      "&:hover": {
        background: "#a1a1a1",
      },
    },
  },
  listHeader: {
    padding: "2px",
    marginTop: "4px",
  },
  listItem: {
    cursor: "pointer",
    "&:hover": {
      backgroundColor: "rgba(111, 155, 231, 0.15)",
    },
    listStyleType: "none",
    padding: "10px 12px",
    borderBottom: "1px solid #f0f0f0",
    fontSize: "14px",
    fontFamily: "'Inter', sans-serif",
    transition: "background-color 0.2s ease",
    display: "flex",
    alignItems: "center",
  },
  emptyState: {
    padding: "12px",
    textAlign: "center",
    color: "#888",
    fontSize: "13px",
    fontStyle: "italic",
    fontFamily: "'Inter', sans-serif",
  },
  labelIcon: {
    marginRight: "8px",
    fontSize: "18px",
    verticalAlign: "middle",
  },
  // editWrapper:{
  //   background: "#ffffff !important",
  // color: "#000000 !important",
  // border: "1px solid #ccc !important",
  // }
});

const EditLabels: React.FC<EditLabelsProps> = ({
  onLabelSave,
  getCurrentChatId,
}) => {
  const [chatId, setChatId] = useState("");
  const [labelName, setLabelName] = useState("");
  const [oldLabelName, setOldLabelName] = useState("");
  const [allLabels, setAllLabels] = useState<any>([]);

  const [sEmail, setsEmail] = useState("");
  const { enqueueSnackbar } = useSnackbar();
  const previousChatIdRef = useRef("");
  const [componentKey, setComponentKey] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showList, setShowList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const classes = useStyles();

  const getCurrentChatIdInternal = (): string | null => {
    const activeChatElement = document.querySelector(
      '[data-soft-view-current="true"]',
    );
    return activeChatElement?.getAttribute("data-soft-view-id") || null;
  };
  const getColorFromKey = (key: string) => {
    let hash = 0;

    for (let i = 0; i < key.length; i++) {
      hash = key.charCodeAt(i) + ((hash << 5) - hash);
    }

    const colors = [
      "#F44336", // red
      "#E91E63", // pink
      "#9C27B0", // purple
      "#3F51B5", // indigo
      "#03A9F4", // light blue
      "#009688", // teal
      "#4CAF50", // green
      "#FF9800", // orange
    ];

    return colors[Math.abs(hash) % colors.length];
  };

  const handleSaveLabel = async (name: string) => {
    setIsSaving(true);
    setShowList(false);
    let formData = {
      openChatId: chatId,
      label: name,
      email: sEmail,
      platform: "googleChat",
    };
    try {
      let res;

      if (oldLabelName.trim().length > 0 && name.trim().length === 0) {
        res = await apihandler("POST", {
          request: "savelabel",
          openChatId: chatId,
          label: "",
          platform: "googleChat",
        });

        if (res) {
          enqueueSnackbar(`Label "${oldLabelName}" deleted successfully!`, {
            variant: "success",
            autoHideDuration: 3000,
          });
          setOldLabelName("");
          setLabelName("");
        }
      } else if (
        oldLabelName.length > 0 &&
        name.trim() != oldLabelName.trim()
      ) {
        res = await API.updateLabelName(formData);
        if (res) {
          enqueueSnackbar(`Label "${name}" updated successfully!`, {
            variant: "success",
            autoHideDuration: 3000,
          });
        }
      } else if (name.trim().length > 0 && oldLabelName.length == 0) {
        res = await API.saveLabelName(formData);
        if (res) {
          enqueueSnackbar(`Label "${name}" saved successfully!`, {
            variant: "success",
            autoHideDuration: 3000,
          });
        }
      }

      setLabelName(name);
      setComponentKey((k) => k + 1);
      if (onLabelSave) {
        const currentChatId = getCurrentChatId
          ? getCurrentChatId()
          : getCurrentChatIdInternal();
        if (currentChatId) onLabelSave(name, currentChatId);
      }
      fetchLabelName();
      return res;
    } catch (err: any) {
      let errorMessage =
        err.response?.data?.message || err.message || "Failed to update label";
      setLabelName(oldLabelName);
      setComponentKey((k) => k + 1);
      let message = "";
      if (errorMessage.includes("not connected")) {
        message = "Please connect the app first";
      } else {
        message = errorMessage;
      }
      enqueueSnackbar(message, {
        variant: errorMessage.includes("Label change restricted")
          ? "warning"
          : "error",
        autoHideDuration: errorMessage.includes("Label change restricted")
          ? 3000
          : 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const fetchLabelName = async () => {
    const isPersonaChange = JSON.parse(
      localStorage.getItem("isActivePersonaChange") || "false",
    );

    try {
      const res = await apihandler("GET", { request: "getlabel" });
      if (res?.data?.labels) {
        const currentChatId = getCurrentChatId
          ? getCurrentChatId()
          : getCurrentChatIdInternal();
        const normalizedChatId = currentChatId?.startsWith("/")
          ? currentChatId.slice(1)
          : currentChatId;

        for (const labelData of res.data.labels) {
          setAllLabels((prevLabels) => {
            if (prevLabels.includes(labelData.labelName)) {
              return prevLabels;
            }
            return [...prevLabels, labelData.labelName];
          });
          const chatExists = labelData.chatIds.some((chat: any) => {
            const normalizedStoredId = chat.chatId.startsWith("/")
              ? chat.chatId.slice(1)
              : chat.chatId;
            const lastStored = normalizedStoredId?.split("/").pop();
            const lastChat = normalizedChatId?.split("/").pop();
            return lastStored === lastChat && chat.platform === "googleChat";
          });
          if (chatExists) {
            setLabelName(labelData.labelName);
            setOldLabelName(labelData.labelName);
            if (isPersonaChange) {
              getAllPersonas().then(async (updatedPersonas) => {
                updatedPersonas.forEach((persona) => {
                  const { isActive, percentageTrained, selectedChats } =
                    persona;
                  if (
                    !isActive &&
                    percentageTrained === 100 &&
                    selectedChats.includes(currentChatId)
                  ) {
                    handleSaveActivePersona(persona);
                  }
                });
              });
            }
          }
        }
      }
    } catch (err) {
      console.error("Error fetching label:", err);
      setLabelName("");
    }
  };

  const getAllPersonas = async () => {
    try {
      const res = await apihandlerForPersonas("GET", {
        request: "getAllPersonas",
        personaDetails: {},
      });
      if (res && res.data) {
        return res.data; // Return the fetched personas
      }
      return [];
    } catch (err) {
      console.error("Error fetching personas:", err);
      return [];
    }
  };

  useEffect(() => {
    const email = localStorage.getItem("LoginEmail");
    setsEmail(`${email}`);
    const currentChatId = getCurrentChatId
      ? getCurrentChatId()
      : getCurrentChatIdInternal();
    setChatId(`${currentChatId}`);
    previousChatIdRef.current = `${currentChatId}`;
    fetchLabelName();
  }, []);

  const handleSaveActivePersona = async (persona) => {
    const { personaId } = persona;
    if (!personaId) {
      return;
    }
    try {
      const payload = {
        request: "setActivePersona",
        personaDetails: { personaId, isActive: true },
      };
      await apihandlerForPersonas("POST", payload);
      getAllPersonas();
    } catch (err) {
      console.error("Error setting active persona:", err);
    }
  };
  const cancelButton = document?.querySelector(
    'button[editext="cancel-button"]',
  ) as HTMLButtonElement;

  if (cancelButton) {
    cancelButton.addEventListener("click", () => {
      setShowList(false);
    });
  }

  useEffect(() => {
    const observer = new MutationObserver(() => {
      const currentChatId = getCurrentChatId
        ? getCurrentChatId()
        : getCurrentChatIdInternal();

      if (currentChatId && currentChatId !== previousChatIdRef.current) {
        previousChatIdRef.current = currentChatId;
        setChatId(currentChatId);
        fetchLabelName();
      }
    });

    const chatList = document.querySelector("[data-soft-view-list]");
    if (chatList) {
      observer.observe(chatList, {
        attributes: true,
        subtree: true,
        attributeFilter: ["data-soft-view-current"],
      });
    }

    return () => observer.disconnect();
  }, [sEmail, getCurrentChatId]);

  return (
    <div   style={{ position: "relative",backgroundColor:"#ffffff !important" }}>
      <StyledEdiText
        key={componentKey}
        type="text"
        value={labelName}
        onSave={handleSaveLabel}
        inputProps={{
          placeholder: "Enter your label",
          disabled: isSaving,

          onFocus: (e) => {
            setSearchQuery(e.target.value);
            setShowList(true); // cursor inside input
          },

          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            setSearchQuery(e.target.value);
            setShowList(true); // user types
          },

          onBlur: (e) => {
            // small delay so click on list works
            setTimeout(() => {
              setShowList(false);
            }, 200);
          },

          onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") {
              e.preventDefault();

              const saveButton = (
                e.currentTarget.parentElement as HTMLElement
              )?.querySelector(
                'button[editext="save-button"]',
              ) as HTMLButtonElement;

              saveButton?.click();
            }
          },
        }}

      />

      {showList && (
        <ul className={classes.labelList}>
          {allLabels.filter((l: string) =>
            l.toLowerCase().includes(searchQuery.toLowerCase()),
          ).length > 0 ? (
            allLabels
              .filter((l: string) =>
                l.toLowerCase().includes(searchQuery.toLowerCase()),
              )
              .map((label: string) => (
                <li
                  key={label}
                  onMouseDown={() => {
                    handleSaveLabel(label);
                    setSearchQuery(label);
                    setShowList(false);
                  }}
                  className={classes.listItem}
                >
                  <LabelImportantIcon
                    className={classes.labelIcon}
                    style={{ color: getColorFromKey(label), opacity: 0.7 }}
                  />
                  <span>{label.charAt(0).toUpperCase() + label.slice(1)}</span>
                </li>
              ))
          ) : (
            <li className={classes.emptyState}>
              No labels matching <b>{`${searchQuery}`}</b>
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default EditLabels;
