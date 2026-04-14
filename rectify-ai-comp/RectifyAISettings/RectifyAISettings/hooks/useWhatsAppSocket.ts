import { useState, useEffect, useCallback, useRef } from "react";
import { getWASocket } from "../singleTonSocket";
import { Chat, WhatsAppConnectionData } from "../types";

export const useWhatsAppSocket = (
  sessionId: string | null,
  host: string | undefined,
  callGetConnctedApps: (data: boolean) => Promise<any>,
  setTabIndex: (index: number) => void,
) => {
  const [whatsAppQrCode, setWhatsAppQrCode] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [chatSelectorLoader, setChatSelectorLoader] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [openWhatsappQrModal, setOpenWhatsappQrModal] = useState(false);
  const [accountMismatchDialog, setAccountMismatchDialog] = useState(false);
  const [currentWhatsAppAccount, setCurrentWhatsAppAccount] = useState("");
  const [waEnabled, setWaEnabled] = useState<string[]>([]);

  const waSocketRef = useRef<any>(null);

  const saveWhatsAppUserId = useCallback((id: string) => {
    const request = indexedDB.open("MyAppDB", 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
    };
    request.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const tx = db.transaction("settings", "readwrite");
      tx.objectStore("settings").put({ key: "whatsAppUserId", value: id });
      tx.oncomplete = () => db.close();
    };
  }, []);

  const onToggleWa = useCallback(
    (chatId: string) => {
      setWaEnabled((prev) => {
        if (chatId === "all-groups") {
          const groups = chats.filter((c) => c.id.endsWith("@g.us"));
          const allOn = groups.every((c) => prev.includes(c.id));
          return allOn
            ? prev.filter((id) => !groups.some((c) => c.id === id))
            : [...prev, ...groups.map((c) => c.id)];
        }
        if (chatId === "all-chats") {
          const dms = chats.filter((c) => !c.id.endsWith("@g.us"));
          const allOn = dms.every((c) => prev.includes(c.id));
          return allOn
            ? prev.filter((id) => !dms.some((c) => c.id === id))
            : [...prev, ...dms.map((c) => c.id)];
        }
        const idx = prev.indexOf(chatId);
        return idx > -1
          ? prev.filter((id) => id !== chatId)
          : [...prev, chatId];
      });
    },
    [chats],
  );

  useEffect(() => {
    if (sessionId && host === "web.whatsapp.com") {
      const waSocket = getWASocket(sessionId);
      waSocketRef.current = waSocket;

      const handleGetLoginEmail = () => {
        const loginEmail = localStorage.getItem("LoginEmail");
        if (loginEmail) waSocket.emit("loginEmail", loginEmail);
      };

      const handleUpsertingContacts = () => setChatSelectorLoader(true);
      const handleDoneUpsertingContacts = () => setChatSelectorLoader(false);

      const handleContactNames = (data: any) => {
        setChats((prevChats) => {
          const merged = [...data.contactNames, ...prevChats];
          return Array.from(
            new Map(merged.map((chat: any) => [chat.id, chat])).values(),
          );
        });
        setChatSelectorLoader(false);
      };

      const handleGroupUpdated = (data: any) => {
        setChats((prevChats) => {
          const updatedChats = [...prevChats];
          data.updatedContacts.forEach((updated: any) => {
            const index = updatedChats.findIndex((c) => c.id === updated.id);
            if (index !== -1) {
              updatedChats[index] = {
                ...updatedChats[index],
                name: updated.name,
              };
            } else {
              updatedChats.push(updated);
            }
          });
          return updatedChats;
        });
      };

      waSocket.on("getLoginEmail", handleGetLoginEmail);
      waSocket.on("upsertingContacts", handleUpsertingContacts);
      waSocket.on("doneUpsertingContacts", handleDoneUpsertingContacts);
      waSocket.on("contactNames", handleContactNames);
      waSocket.on("groupUpdated", handleGroupUpdated);

      return () => {
        waSocket.off("getLoginEmail", handleGetLoginEmail);
        waSocket.off("upsertingContacts", handleUpsertingContacts);
        waSocket.off("doneUpsertingContacts", handleDoneUpsertingContacts);
        waSocket.off("contactNames", handleContactNames);
        waSocket.off("groupUpdated", handleGroupUpdated);
      };
    }
  }, [sessionId, host, saveWhatsAppUserId]);

  const handleWhatsAppConnect = useCallback(() => {
    if (!waSocketRef.current) return;

    setOpenWhatsappQrModal(true);
    setWhatsAppQrCode("");
    setErrorMessage("");

    const lastWidMd = localStorage.getItem("last-wid-md");
    const token = localStorage.getItem("phoenixLoginToken");

    waSocketRef.current.emit("initWhatsApp", {
      sessionId,
      lastWidMd: lastWidMd || undefined,
      token,
    });

    const handleQr = (qr: string) => setWhatsAppQrCode(qr);

    const handleConnection = (
      data: WhatsAppConnectionData & { status: string },
    ) => {
      if (data.status === "connected") {
        saveWhatsAppUserId(data.userId);
        callGetConnctedApps(true);
        setOpenWhatsappQrModal(false);
        setTabIndex(3); // CHAT_PREFERENCES
        setChatSelectorLoader(true);
      } else if (data.status === "disconnected") {
        callGetConnctedApps(true);
        setErrorMessage("WhatsApp disconnected");
        setOpenWhatsappQrModal(false);
      } else if (data.status === "mismatch") {
        setErrorMessage("WhatsApp account mismatch detected");
        setOpenWhatsappQrModal(false);
        setCurrentWhatsAppAccount(data.currentAccount);
        setAccountMismatchDialog(true);
      }
    };

    const handleError = (error: any) => {
      setErrorMessage(
        typeof error === "string" ? error : "Failed to connect to WhatsApp",
      );
      setOpenWhatsappQrModal(false);
    };

    waSocketRef.current.on("qr", handleQr);
    waSocketRef.current.on("connection", handleConnection);
    waSocketRef.current.on("error", handleError);

    return () => {
      waSocketRef.current?.off("qr", handleQr);
      waSocketRef.current?.off("connection", handleConnection);
      waSocketRef.current?.off("error", handleError);
    };
  }, [sessionId, saveWhatsAppUserId, callGetConnctedApps, setTabIndex]);

  return {
    whatsAppQrCode,
    chats,
    chatSelectorLoader,
    errorMessage,
    openWhatsappQrModal,
    accountMismatchDialog,
    currentWhatsAppAccount,
    waEnabled,
    handleWhatsAppConnect,
    setOpenWhatsappQrModal,
    setAccountMismatchDialog,
    setChatSelectorLoader,
    setChats,
    setWaEnabled,
    onToggleWa,
    waSocket: waSocketRef.current,
  };
};
