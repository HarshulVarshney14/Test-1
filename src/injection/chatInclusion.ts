import CryptoJS from "crypto-js";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import { getAppName } from "./hostConfig";
import { setBubbleAndTooltip } from "../ui/bubbleUI";

function matchesAnyJid(input: string | null, jids: string[]): boolean {
  const seg = input?.split("_").find((s) => s.includes("@"));
  if (!seg) return false;

  const [numberPart] = seg.split("@");

  let userChatId: string;
  if (seg.includes("@c.us"))
    userChatId = seg.replace("@c.us", "@s.whatsapp.net");
  else userChatId = seg;

  const encryptedJID = CryptoJS.AES.encrypt(userChatId, "lalitech").toString();
  localStorage.setItem("userChatId", encryptedJID);

  return jids.some((jid) => jid.split("@")[0] === numberPart);
}

export function getCurrentChatId(): string | null {
  const app = getAppName();

  if (app === "slack") {
    return window.location.pathname.split("/")[3] || null;
  }

  if (app === "whatsApp") {
    const rawId = document.querySelectorAll("[data-id]")[0];
    return rawId ? rawId.getAttribute("data-id") : null;
  }

  return null;
}

export async function checkChatInclusion() {
  if (getAppName() === "slack") {
    const workSpaceId = window.location.pathname.split("/")[2];
    const email = localStorage.getItem("LoginEmail");
    const chatId = window.location.pathname.split("/")[3];

    fetch(`${process.env.REACT_APP_SERVER}/api9/getUpgradedChats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
      },
      body: JSON.stringify({
        platform: "slack",
        workSpaceId,
        email,
      }),
    })
      .then(async (res: any) => {
        localStorage.setItem("fetchedUpgradedChat", chatId);
        const botInstalledList = await res.json();
        if (!botInstalledList.includes(chatId)) {
          setBubbleAndTooltip({ type: "warning", text: "Bot not found!" });
        } else {
          setBubbleAndTooltip({ type: "success", text: "All set!" });
        }
      })
      .catch(() => {
        setBubbleAndTooltip({ type: "error", text: "Unable to detect bot." });
      });
  } else if (getAppName() === "whatsApp") {
    const rawId = document.querySelectorAll("[data-id]")[0];
    if (rawId) {
      const rawIdValue = rawId.getAttribute("data-id");
      localStorage.setItem("fetchedUpgradedChat", rawIdValue || "");

      fetch(`${process.env.REACT_APP_SERVER}/api9/whatsapp/getpreferences`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("phoenixLoginToken")}`,
        },
        body: JSON.stringify({
          userId: await getWhatsAppUserId(),
        }),
      }).then(async (res: any) => {
        const response = await res.json();
        if (matchesAnyJid(rawIdValue, response.preferences)) {
          setBubbleAndTooltip({ type: "success", text: "All set!" });
          localStorage.setItem("userstate", "Enabled");
        } else {
          setBubbleAndTooltip({ type: "warning", text: "Not enabled!" });
          localStorage.setItem("userstate", "NotEnabled");
        }
      });
    }
  }
}

export async function checkChatInclusionIfNeeded() {
  const token = localStorage.getItem("phoenixLoginToken");
  if (!token) return;

  const chatId = getCurrentChatId();
  if (!chatId) return;

  const alreadyFetched = localStorage.getItem("fetchedUpgradedChat");
  if (alreadyFetched === chatId) return;

  await checkChatInclusion();
}
