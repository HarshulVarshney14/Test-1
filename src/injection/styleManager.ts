import {
  REACT_APP_SLACK_HOST,
  REACT_APP_WHATSAPP_HOST,
  REACT_APP_GCHAT_HOST,
  REACT_APP_MS_TEAMS_HOST,
  WHATSAPP_TOOLBAR_SELECTOR_NEW,
  IS_GOOGLE,
} from "./hostConfig";

function upsertStyle(id: string, cssText: string) {
  const parent = document.head || document.documentElement;
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    el.setAttribute("data-rectify-style", "true");
    parent.appendChild(el);
  }
  if (el.innerHTML !== cssText) el.innerHTML = cssText;
}
function applyGlobalScrollbarStyles() {
  const css = `
    * {
      scrollbar-width: none !important;
      -ms-overflow-style: none !important;
    }
    *::-webkit-scrollbar {
      display: none !important;
      width: 0 !important;
      height: 0 !important;
    }
  `;
  upsertStyle("rectify-global-scrollbar-hide", css);
}

export function applyDefaultStyles() {
  applyGlobalScrollbarStyles();
  const isHost = window.location.hostname;

  // 🔹 SLACK
  if (REACT_APP_SLACK_HOST && isHost === REACT_APP_SLACK_HOST) {
    // NOTE:
    //  - body color here is to override Bootstrap's dark text (#212529)
    //    which otherwise makes Slack dark-theme unreadable.
    //  - We use Slack's own CSS variable so we stay in sync with their theme.
    const css = `
        body {
          color: rgb(var(--sk_primary_foreground)) !important;
        }

        #chatSuggestionExt,
        #AIRoot {
          color: rgb(var(--sk_primary_foreground, 255, 255, 255));
        }
        .popover { background-color: transparent; border: none }
        .p-view_contents .p-view_contents--primary{ z-index: 0; }
        .p-view_header.p-view_header--without-bottom-border{ z-index: 0; }
        .p-view_header.p-view_header--with-channel-tabs { position: relative; z-index: 0; }
        .p-classic_nav__model__title__name__tabs__workspace_ia{ z-index: 0; }
        .p-classic_nav__model__title__name__tabs__workspace{ position: relative; z-index: 0; }
        .p-flexpane--ia_details_popover .p-flexpane_header{ z-index: 0; }
        .p-ia4_client .p-view_contents--secondary{ z-index: 0; }
        .c-wysiwyg_container .c-wysiwyg_container__formatting .c-button-unstyled{ opacity:1 }

        header.x1n2onr6.xfo81ep.x9f619.x78zum5.x6s0dn4.xh8yej3.x7j6532.x1pl83jw.x1j6awrg.x1te75w5.x162n7g1.x4eaejv.xcock1l.x1s928wv.xl9llhp.x1qj619r.x1r9ni5o.xvkby78.x889kno.x1a8lsjc.x1swvt13.x1pi30zi {
          z-index: auto !important;
        }
        .p-client__banners{
          z-index: 0 !important;
        }
      `;
    upsertStyle("rectify-style-slack", css);

    // 🔹 WHATSAPP
  } else if (REACT_APP_WHATSAPP_HOST && isHost === REACT_APP_WHATSAPP_HOST) {
    const header = document.querySelector<HTMLElement>("#gb");
    if (header) header.style.setProperty("z-index", "0", "important");

    const unreadBadge = document.querySelector(
      'span[aria-label$="unread messages"]',
    ) as HTMLElement | null;
    if (unreadBadge) {
      unreadBadge.style.width = "20px";
      unreadBadge.style.height = "20px";
    }

    const newVersion = document.getElementsByClassName(
      WHATSAPP_TOOLBAR_SELECTOR_NEW,
    )[0];

    const cssOld = `
        div[data-focusid="status-row-item"]._ak73 { display: flex; column-gap: 2rem; }
        .apply-flex-center { display:grid; place-items: center; }
        div[role="dialog"] { position: relative; z-index: 9999; }
        div[aria-label="My status"] { margin: 0px 10px 16px -24px; }

        header.x1n2onr6.x9f619.x78zum5.x6s0dn4.xh8yej3.x7j6532.x1pl83jw.x1j6awrg.x1te75w5.x1iygr5g.x4eaejv.xcock1l.x1s928wv.xl9llhp.x1qj619r.x1r9ni5o.xvkby78.x42zw1d.x889kno.x1a8lsjc.xf7dkkf.xv54qhq.xu306ak.x1h1zc6f{
          z-index: 0;
        }

        span.x1c4vz4f.x2lah0s.xdl72j9.xso031l.x1q0q8m5.xa93pmm.x42zw1d.x178xt8z.x13fuv20.xx42vgk{
          position: relative;
          z-index: 1;
        }

        span.x184q3qc.xqxll94.x1s928wv.xhkezso.x1gmr53x.x1cpjm7i.x1fgarty.x1943h6x.x193iq5w.xeuugli.x13faqbe.x1vvkbs.x1lliihq.x1fj9vlw.x1pse0pq.x1pg5gke.xjb2p0i.xfjzk2p.xl2ypbo.x1ic7a3i {
          margin-top: -2px !important;
        }

        .x889kno{ z-index: 1!important; }
        .xlup9mm { min-width: 22px; height: 22px; }
        ._ahkm{ margin-right: 5px; }
        .x1ta3ar0 { height: 15px !important; }

        ._ap6h._alzb._alze{
          padding-top:0px !important;
          padding-bottom:0px !important;
        }
          
          .x889kno{
            z-index: 1 !important;
          }
            button[aria-label="Chats"] span[aria-label*="unread"] {
    width: auto;
    height: auto;
}
      `;

    const cssNew = `
        div[role="dialog"] { position: relative; }
        span.x184q3qc.xqxll94.x1s928wv.xhkezso.x1gmr53x.x1cpjm7i.x1fgarty.x1943h6x.x193iq5w.xeuugli.x13faqbe.x1vvkbs.x1lliihq.x1fj9vlw.x1pse0pq.x1pg5gke.xjb2p0i.xfjzk2p.xl2ypbo.x1ic7a3i {
          margin-top: -2px !important;
        }
        span.x1c4vz4f.x2lah0s.xdl72j9.x1q0q8m5.xa93pmm.x42zw1d.x178xt8z.x13fuv20.xx42vgk.x1qhh985{
          position: relative;
          z-index: 1;
        }
        .xlup9mm { min-width: 22px; height: 22px; }
        ._ahkm{ margin-right: 5px; }
        .x1ta3ar0 { height: 15px !important;
        }
       
        .x889kno{
             z-index: 1 !important;
          }
          button[aria-label="Chats"] span[aria-label*="unread"] {
    width: auto;
    height: auto;
}
     ._ap6h._alzb._alze{
          padding-top:0px !important;
          padding-bottom:0px !important;
        }
      `;

    upsertStyle("rectify-style-whatsapp", newVersion ? cssNew : cssOld);

    // 🔹 GOOGLE CHAT / GMAIL
  } else if (
    (REACT_APP_GCHAT_HOST && isHost === REACT_APP_GCHAT_HOST) ||
    isHost === "chat.google.com" ||
    isHost === "mail.google.com"
  ) {
    const css = `
        button[aria-label="Search chat"].bEP svg {
          width: 24px !important;
          height: 45px !important;
          margin-top: 4px !important;
          padding:1px;
        }
        .UDyRYe{ position: relative; z-index:-1 !important;
         }
        .brC-dA-I.aT5-aOt-I-Jp .aT5-aOt-I-JX-Jw{ height:45px !important; }
        .brC-dA-I.aT5-aOt-I-Jp .aT5-aOt-I-JX-atM{ height:45px !important; }
        .Kk7lMc-QWPxkf-LgbsSe.DWWcKd-OomVLb-LgbsSe-barxie .DWWcKd-OomVLb-LgbsSe-Bz112c-haAclf{ height:45px !important; }
        .hx .gs{
        padding:0px 0px 20px 2rem !important;
        }
          .qp form.bas button[aria-label="Search mail"].bEP{
          padding:10px !important
          }
          .gb_Fd:not(.gb_Me) button[aria-label="Search chat"]{
          padding:10px !important
          }
          .gb_3a.gb_H .gb_Fd svg{
          padding:0px !important
          }
          .jvIjkd{
          padding:0px !important;
         margin-left:0px !important;
         width:60px !important;
          }
         .MTQZtb{
           padding:0px !important;
         margin-right:0px !important;
         }
          .zA>td.oZ-x3{
          padding:0px 0px 0px 12px !important;
          width:45px !important;
          }
          .zA>td.apU{
          padding:0px 30px  0px 0px !important;
          }
          div[jsname="Zpe2Q"][jscontroller="Fbs7u"] {
  z-index: 1 !important;
}
  div[jsname="uwkwCe"][class*="vIO7af"] {
  z-index: 1 !important;
  position: relative;
}
      `;
    upsertStyle("rectify-style-google", css);

    // 🔹 MS TEAMS
  } else if (REACT_APP_MS_TEAMS_HOST && isHost === REACT_APP_MS_TEAMS_HOST) {
    const css = `
        .r1wl4h11 { min-height: auto !important; }
        .css-yb0lig { font-size: 1.7rem !important; font-weight: normal !important; }
        .css-mbfek { font-size: 1.8rem !important; font-weight: normal !important; }
        .css-zq6grw { font-weight: normal !important; font-size: 1.6rem !important; }
        .css-u30lmt { font-size: 1rem !important; font-weight: normal !important; }
        .css-vubbuv { font-size: x-large !important; }
        #summary_input_textfield { width: 88%; }
        .MuiButton-root { font-size: 1.2rem !important; }
        .MuiTooltip-tooltip { font-size: 1.2rem !important; }
        .whatsAppCancelbutton{ height: 24.3px !important; width: 1em !important; font-size: 2.5rem !important; }
        .teamsCancelbutton{ height: 24.3px !important; width: 1em !important; font-size: 2.5rem !important; }
      `;
    upsertStyle("rectify-style-teams", css);
  }

  // 🔹 Common styles shared across hosts
  const commonCss = `
      .styles-module_Editext__edit_button__weU4W{ border-radius: 10px; width: 50px; }
      .styles-module_Editext__button__Grp1Q{ border-radius: 10px; }
      .styles-module_Editext__input__A3MR3{ border-radius: 10px; }
      div[editext="view"]{ color: var(--rectify-text-link); }

      .whatsAppCancelbutton{
        width: 32px;
        cursor: pointer;
        height: 38.3px;
        padding: 6px;
        z-index: 10;
        position: relative;
        background: var(--rectify-hover-bg);
        border-left: 1px solid var(--rectify-border);
        border-radius: 0px 8px 8px 0px;
        pointer-events: auto;
        font-size: 2.5rem !important;
      }

      .teamsCancelbutton{
        width: 32px;
        cursor: pointer;
        height: 38.3px;
        padding: 6px;
        z-index: 9999999;
        position: relative;
        background: var(--rectify-hover-bg);
        border-left: 1px solid var(--rectify-border);
        border-radius: 0px 8px 8px 0px;
        pointer-events: auto;
        font-size: 2.5rem !important;
      }
    `;
  upsertStyle("rectify-style-common", commonCss);
}

export function applyCustomSearchIconStyles() {
  if (IS_GOOGLE) {
    const svg = document.querySelector(
      'button[aria-label="Search chat"].bEP svg',
    ) as SVGElement | null;
    if (svg) {
      svg.style.width = "24px";
      svg.style.height = "45px";
      svg.style.padding = "1px";
    }
  }
  const svg2 = document.querySelector("gs") as SVGElement | null;
  if (svg2) {
    svg2.style.padding = "0px 0px 20px 20px";
  }
  const css = `
      .FH { padding: 0px !important; }
      .t6 { padding: 0px !important; }

      .xlup9mm { min-width: 22px; height: 22px; }
      ._ahkm{ margin-right: 5px; }
      .x1ta3ar0 { height: 15px !important; }
      ._ap6h._alzb._alze{ padding-top:0px !important; padding-bottom:0px !important; }

      .brC-dA-I.aT5-aOt-I-Jp .aT5-aOt-I-JX-Jw{ height:40px !important; }
      .brC-dA-I.aT5-aOt-I-Jp .aT5-aOt-I-JX-atM{ height:40px !important; }
      .Kk7lMc-QWPxkf-LgbsSe.DWWcKd-OomVLb-LgbsSe-barxie .DWWcKd-OomVLb-LgbsSe-Bz112c-haAclf{ height:40px !important; }
       .gs{
        padding:0px 0px 20px 20px;
        }
          // .qp form.bas button.bEP{
          // padding:10px
          // }
          .gb_Fd:not(.gb_Me) button[aria-label="Search chat"]{
          padding:10px
          }
          div[jsname="Zpe2Q"][jscontroller="Fbs7u"] {
  z-index: 1 !important;
}
  div[jsname="uwkwCe"][class*="vIO7af"] {
  z-index: 1 !important;
  position: relative;
}
    `;
  upsertStyle("rectify-style-shared", css);
}

export function setupGoogleSearchObserver() {
  if (!IS_GOOGLE || !document.body) return;

  const obs = new MutationObserver(() => {
    if (document.querySelector('button[aria-label="Search chat"].bEP svg')) {
      applyCustomSearchIconStyles();
      obs.disconnect();
    }
  });

  obs.observe(document.body, { childList: true, subtree: true });

  const cleanup = () => obs.disconnect();
  window.addEventListener("pagehide", cleanup, { once: true });
  window.addEventListener("beforeunload", cleanup, { once: true });
}
