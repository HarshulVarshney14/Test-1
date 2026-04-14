import App_Icon from "../assets/icon48.png";
import * as whatsappUtil from "../utils/whatsapp";
import slackUtil from "../utils/slack";
import {
  REACT_APP_SLACK_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_MS_TEAMS_HOST,
  REACT_APP_GCHAT_HOST,
  WHATSAPP_TOOLBAR_SELECTOR_NEW,
} from "../injection/hostConfig";
import { isMsTeams } from "../utils/getCurrentHost";

export interface BubbleAndTooltipParams {
  type: string;
  text: string;
}
export function setBubbleAndTooltip(params: BubbleAndTooltipParams) {
  const { type, text } = params;
  let color = "";
  switch (type) {
    case "error":
      color = "rgb(241, 36, 36)";
      break;
    case "success":
      color = "rgb(82, 158, 78)";
      break;
    case "warning":
      color = "rgb(237, 243, 72)";
      break;
    default:
      color = "";
      break;
  }

  const tooltip = document.getElementById("tooltip");
  const bubble = document.getElementById("bubble");
  const nudgeVisible = document.getElementById("nudgeId");

  if (tooltip && bubble) {
    tooltip.innerText = text;
    bubble.style.backgroundColor = color;
    if (type === "success" && nudgeVisible) {
      localStorage.setItem("isNewUser", JSON.stringify(false));
      nudgeVisible.style.display = "none";
    }
  }
}

export function createBubble() {
  const bubble = document.createElement("div");
  bubble.id = "bubble";
  bubble.style.position = "absolute";
  bubble.style.backgroundColor = "var(--rectify-bg-secondary, red)";
  bubble.style.color = "var(--rectify-text-primary, white)";
  bubble.style.borderRadius = "50%";
  bubble.style.width = "5px";
  bubble.style.height = "5px";
  bubble.style.fontSize = "10px";
  bubble.style.display = "flex";
  bubble.style.alignItems = "center";
  bubble.style.justifyContent = "center";

  const host = window.location.hostname;

  if (
    host === REACT_APP_GCHAT_HOST ||
    host === "chat.google.com" ||
    host === "mail.google.com"
  ) {
    bubble.style.left = "16px";
    bubble.style.marginTop = "-5px";
  } else {
    bubble.style.left = host === REACT_APP_SLACK_HOST ? "15px" : "";
    bubble.style.right = host === REACT_APP_WHATSAPP_HOST ? "1px" : "";
    bubble.style.margin =
      host === REACT_APP_WHATSAPP_HOST ? "-2px 17px 0px 0px" : "0px";
  }

  if (host === REACT_APP_MS_TEAMS_HOST) {
    bubble.style.marginLeft = "25px";
  }

  bubble.style.transform = "translate(50%, -50%)";
  bubble.style.zIndex = "1";
  return bubble;
}

export function createTooltip() {
  const pElement = document.querySelector(
    ".selectable-text.copyable-text.x15bjb6t.x1n2onr6"
  );
  if (pElement && pElement instanceof HTMLParagraphElement) {
    pElement.style.marginTop = "0px";
  }

  const tooltip = document.createElement("span");
  tooltip.id = "tooltip";
  tooltip.innerText = "Login required";
  tooltip.style.visibility = "hidden";
  tooltip.style.backgroundColor = "var(--rectify-bg-primary, black)";
  tooltip.style.color = "var(--rectify-text-primary, #fff)";
  tooltip.style.border = "1px solid var(--rectify-border, #444)";
  tooltip.style.textAlign = "center";
  tooltip.style.borderRadius = "6px";
  tooltip.style.padding = "5px 10px";
  tooltip.style.position = "absolute";
  tooltip.style.zIndex = "1";
  tooltip.style.bottom = "125%";
  tooltip.style.left = "50%";
  tooltip.style.transform = "translateX(-50%)";
  tooltip.style.opacity = "0";
  tooltip.style.transition = "opacity 0.3s";
  tooltip.style.whiteSpace = "nowrap";

  if (window.location.hostname === REACT_APP_MS_TEAMS_HOST) {
    tooltip.style.marginLeft = "30px";
  }

  return tooltip;
}

export function createNudge() {
  const whatsapp = window.location.hostname === REACT_APP_WHATSAPP_HOST;
  const slack = window.location.hostname === REACT_APP_SLACK_HOST;
  const msTeams = window.location.hostname === REACT_APP_MS_TEAMS_HOST;

  const container = document.createElement("div");
  container.id = "nudgeId";
  Object.assign(container.style, {
    position: "absolute",
    zIndex: "2147483647",
    top: whatsapp ? "-120%" : slack ? "-90%" : msTeams ? "-5px" : "-100%",
    right: msTeams ? "unset" : "-4rem",
    left: msTeams ? "3.5rem" : "unset",
    cursor: "pointer",
    flexDirection: msTeams ? "row" : "column",
    justifyContent: "flex-start",
    transform: msTeams ? "none" : "translate(50%, -50%)",
    display: !localStorage.getItem("isNewUser") ? "flex" : "none",
  });

  const box = document.createElement("div");
  Object.assign(box.style, whatsappUtil.BoxStyles);
  if (slack) Object.assign(box.style, slackUtil.BoxStyles);
  if (msTeams) {
    box.style.margin = "0";
  }
  box.innerText = "Click here to login";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  if (msTeams) {
    svg.setAttribute("width", "15");
    svg.setAttribute("height", "22");
    svg.setAttribute("class", "my-svg");
    svg.style.marginTop = "12px"; // Center vertically roughly
    svg.style.marginRight = "-1px"; // Close gap
  } else {
    svg.setAttribute("width", "30");
    svg.setAttribute("height", "22");
    svg.setAttribute("class", "my-svg");
    svg.style.top = "12px";
    Object.assign(svg.style, whatsappUtil.SvgStyle);
    if (slack) Object.assign(svg.style, slackUtil.SvgStyle);
  }

  const triangle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "polygon"
  );

  if (msTeams) {
    // Pointing Left: Tip at 0,11. Base at 15,0 and 15,22
    triangle.setAttribute("points", "0,11 15,0 15,22");
  } else {
    triangle.setAttribute("points", "0,16 15,0 30,16");
  }

  triangle.setAttribute("fill", "var(--rectify-blue, #4a82e1)");
  triangle.setAttribute("stroke", "none");

  if (!msTeams) {
    const leftLine = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "line"
    );
    leftLine.setAttribute("x1", "0");
    leftLine.setAttribute("y1", "16");
    leftLine.setAttribute("x2", "15");
    leftLine.setAttribute("y2", "0");
    leftLine.setAttribute("stroke", "#4251a7");
    leftLine.setAttribute("stroke-width", "1");

    const rightLine = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "line"
    );
    rightLine.setAttribute("x1", "15");
    rightLine.setAttribute("y1", "0");
    rightLine.setAttribute("x2", "30");
    rightLine.setAttribute("y2", "16");
    rightLine.setAttribute("stroke", "#4251a7");
    rightLine.setAttribute("stroke-width", "1");

    svg.appendChild(triangle);
    svg.appendChild(leftLine);
    svg.appendChild(rightLine);
  } else {
    svg.appendChild(triangle);
  }

  if (msTeams) {
    container.appendChild(svg);
    container.appendChild(box);
  } else {
    container.appendChild(box);
    container.appendChild(svg);
  }

  return container;
}

export function createMainIcon() {
  const icon = document.createElement("img");
  icon.src = App_Icon;

  let iconSize = "20px";
  if (
    window.location.hostname.includes("chat.google.com") ||
    window.location.hostname.includes("mail.google.com")
  ) {
    iconSize = "24px";
  }
  if(isMsTeams()) {
    icon.style.paddingLeft = "10px";
  }
  icon.style.width = iconSize;
  icon.style.height = iconSize;
  icon.style.cursor = "pointer";
  icon.style.marginRight = "16px";
  icon.id = "native-ai-icon";
  return icon;
}

export function addPersonalisedStyling(
  div: HTMLDivElement,
  currentURL: string,
  bubbleDiv?: HTMLDivElement
) {
  if (currentURL === REACT_APP_WHATSAPP_HOST) {
    const newVersion = document.getElementsByClassName(
      WHATSAPP_TOOLBAR_SELECTOR_NEW
    )[0];

    if (newVersion) {
      div.style.marginLeft = "0.5rem";
      div.style.alignSelf = "flex-end";
      div.style.display = "flex";
      div.style.height = "40px";
      div.style.justifyContent = "center";
      div.style.alignItems = "center";
      if (bubbleDiv) bubbleDiv.style.marginTop = "1.4rem";
    } else {
      div.style.marginRight = "1rem";
      div.style.alignSelf = "flex-end";
      div.style.bottom = "0";
    }
  }
}
