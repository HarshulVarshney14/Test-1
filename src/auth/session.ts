import api from "../lib/apiClient";
import { setBubbleAndTooltip } from "../ui/bubbleUI";
import { IS_GOOGLE } from "../injection/hostConfig";

function adjustGoogleOverlayZIndex() {
  if (!IS_GOOGLE) return;

  requestAnimationFrame(() => {
    const replyModal = document.getElementById("replyModal"); // modal1
    const aiModal = document.getElementById("AIChat-summary-Model"); // modal2
    const el = document.querySelector(".ahNnGc") as HTMLElement | null;
    const chatSuggestionModal = document.getElementById(
      "chatSuggestionExt"
    ) as HTMLElement | null;

    const meetingEl1 = document.querySelector(".AgG2xe") as HTMLElement | null;
    const meetingEl2 = document.querySelector(".vIO7af") as HTMLElement | null;

    // If one of our modals is present, adjust overlay z-index
    if (el && chatSuggestionModal && (aiModal || replyModal)) {
      if (chatSuggestionModal.style.display === "block") {
        el.style.setProperty("z-index", "1", "important");

        if (meetingEl1 && meetingEl2) {
          meetingEl1.style.setProperty("z-index", "1");
          meetingEl2.style.setProperty("z-index", "1");
        }
      }

      if (chatSuggestionModal.style.display === "none") {
        el.style.setProperty("z-index", "-1", "important");
      }
    } else if (meetingEl1 && meetingEl2) {
      // Fallback if our modals aren’t there – keep meeting UI usable
      meetingEl1.style.setProperty("z-index", "1");
      meetingEl2.style.setProperty("z-index", "1");
    }
  });
}
export function loginAndSuggestionModel(
  doNotShowRightNow?: boolean,
  allowInteractive: boolean = false
) {
  try {
    if (typeof chrome !== "undefined" && chrome.runtime) {
      chrome.runtime.sendMessage(
        {
          type: "track_event",
          eventName: "button_click",
          category: "User Interaction",
          label: "Clicked Extension Button",
        },
        () => {}
      );
    }
  } catch {
    // ignore
  }

  validateUser(doNotShowRightNow, allowInteractive);
}

async function validateUser(
  doNotShowRightNow?: boolean,
  allowInteractive: boolean = false
) {
  const token = localStorage.getItem("phoenixLoginToken");
  if (!token || token === "null") {
    if (!allowInteractive) {
      console.debug("[auth] Missing or null token, skipping background validation.");
      return;
    }
    console.debug("[auth] Missing or null token, proceeding with interactive validation to trigger login.");
  }
  try {
    const config = allowInteractive
      ? { headers: { "X-Allow-Interactive-Login": "true" } }
      : undefined;

    const res = await api.get("/api10/user/validate", config);

    if (res.status === 200) {
      if (doNotShowRightNow) {
        setBubbleAndTooltip({ type: "success", text: "All set!" });
        localStorage.setItem("isNewUser", JSON.stringify(false));
        return res.data;
      }

      showSuggestionModel();
      return res.data;
    }

    setBubbleAndTooltip({ type: "error", text: "Please try again!" });
    showSuggestionModel();
    return res.data;
  } catch (err) {
    console.error(err);
  }
}

// This function is used to toggle chat suggestion model.
function showSuggestionModel() {
  const chatSuggestionModal = document.getElementById(
    "chatSuggestionExt"
  ) as HTMLElement | null;

  if (!chatSuggestionModal) return;

  if (chatSuggestionModal.style.display === "none") {
    chatSuggestionModal.style.display = "block";
  } else {
    // covers both "block" and initial empty string
    chatSuggestionModal.style.display = "none";
  }

  // 🔁 After toggling, fix Google Chat overlay z-index
  adjustGoogleOverlayZIndex();
}

export function openNewLoginWindow() {
  const chatSuggestionModal: any = document.getElementById("chatSuggestionExt");
  if (chatSuggestionModal) chatSuggestionModal.style.display = "none";
  const href = `${process.env.REACT_APP_SERVER}/?source=extension`;
  window.open(href, "_phoenixLogin", "height=480,width=640");
  sessionStorage.setItem("phoenix_show_login_snackbar", "1");
}
