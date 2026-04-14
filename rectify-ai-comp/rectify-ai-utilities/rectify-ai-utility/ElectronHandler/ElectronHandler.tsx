export var INSIDE_ELECTRON = false;
if (window.navigator.userAgent.includes("Electron")) {
  INSIDE_ELECTRON = true;
}

const userUrl: string = new URL(window.location.href).hostname;

export var INSIDE_APP_DOMAIN = false;
if (userUrl === `${process.env.REACT_APP_DOMAIN}`) {
  INSIDE_APP_DOMAIN = true;
}
