import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Dialog,
  Tabs,
  Tab,
  Box,
  Alert,
  IconButton,
} from "@mui/material";
import withStyles from "react-jss";
import QRCode from "qrcode";
import { v4 as uuidv4 } from "uuid";

// Icons
import SettingsIcon from "@mui/icons-material/Settings";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CableOutlinedIcon from "@mui/icons-material/CableOutlined";
import MiscellaneousServicesIcon from "@mui/icons-material/MiscellaneousServices";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import PortraitIcon from "@mui/icons-material/Portrait";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import LabelImportantIcon from "@mui/icons-material/LabelImportant";
import HelpOutlineIcon from "@mui/icons-material/Help";
import MarkUnreadChatAltOutlinedIcon from "@mui/icons-material/MarkUnreadChatAltOutlined";
import CardMembershipIcon from "@mui/icons-material/CardMembership";

// Components & Hooks
import RectifyAISettingStyle from "./RectifyAISettingsStyle";
import { icons } from "../../RectifyAIChatSuggestion/RectifyAIChatSuggestion/icons";
import ChatSelector from "./ChatSelection";
import getWhatsAppUserId from "@rectify-ai/rectify-ai-utilities/IndexdbHandler";
import Accounts from "./pages/Accounts";
import AI_Picker from "./pages/AI_Picker";
import Features from "./pages/Features";
import Aboutus from "./pages/Aboutus";
import UserPersona from "./UserPersona/userPersonaMain";
import UserPersonaInfo from "./UserPersona/userPersonaInfo";
import { enqueueSnackbar } from "notistack";

import {
  SettingsProps,
  LANGUAGES,
  APP_DISPLAY_NAMES,
  UPCOMING_PRO_HOSTS,
} from "./types";
import { useWhatsAppSocket } from "./hooks/useWhatsAppSocket";
import { useSettingsTabs } from "./hooks/useSettingsTabs";
import { useDeleteAccount } from "./hooks/useDeleteAccount";
import { useAppConnections } from "./hooks/useAppConnections";
import { usePasswordChange } from "./hooks/usePasswordChange";
import { useGlobalState } from "../../../src/contexts/GlobalStateContext";

import TabPanel from "./components/TabPanel";
import AppPermissionRow from "./components/AppPermissionRow";
import WhatsAppDialogs from "./components/WhatsAppDialogs";
import AdvancedPrivacyTab from "./components/AdvancedPrivacyTab";
import DisconnectConfirmDialog from "./components/DisconnectConfirmDialog";
import Subscription from "./pages/Subscription";
import { SettingsErrorBoundary } from "./components/SettingsErrorBoundary";
import UserPersonaUpcoming from "./pages/UserPersonaUpcoming";
import { saveToLocalStorage,} from "../../../src/utils/common";
const userUrl = new URL(window.location.href).hostname;
let sessionId = localStorage.getItem("sessionId");
if (!sessionId) {
  sessionId = uuidv4();
  localStorage.setItem("checkingsessionId", sessionId!);
}

const RectifyAISettings: React.FC<SettingsProps> = (props) => {
  const {
    classes,
    openSettings,
    settingsClosed,
    connectedApps,
    callGetConnctedApps,
    currentUserDetails,
    phoenixLoggedInUserDetail,
    isChatAIExtension,
    settingModuleIndex,
    host,
    logout,
    telemetryCall,
  } = props;

  const { selectedAIModel, setSelectedSuggestion } = useGlobalState();
  const [informationTooltip, setInformationTooltip] = useState(false);
  const [selectAIModel, setSelectAIModel] = useState(selectedAIModel);
  const handleLogout = useCallback(() => {
    setSelectedSuggestion(null);
    if (logout) logout();
  }, [logout, setSelectedSuggestion]);

  // Core Hooks
  const { value, setValue, handleChange, getTabIndex, a11yProps } =
    useSettingsTabs(
      userUrl === process.env.REACT_APP_WHATSAPP_HOST,
      connectedApps,
      (appName) => {
        if (!isChatAIExtension) return true;
        return !!(
          host?.includes(appName.toLowerCase()) ||
          UPCOMING_PRO_HOSTS.includes(appName)
        );
      },
      settingModuleIndex,
    );

  const {
    whatsAppQrCode,
    chats,
    chatSelectorLoader,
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
    waSocket,
  } = useWhatsAppSocket(sessionId, host, callGetConnctedApps, setValue);

  const {
    isUserConnecting,
    confirmDisconnectDialog,
    appToDisconnect,
    statusUpdate,
    appPermissionHandler,
    openGoogleDrive,
    connectZoom,
    showDisconnectConfirmation,
    handleConfirmDisconnect,
    handleCancelDisconnect,
    disconnectApp,
  } = useAppConnections(
    isChatAIExtension,
    callGetConnctedApps,
    telemetryCall,
    waSocket,
    sessionId,
  );

  const {
    deleteDataDialogOpen,
    deleteAccountDialogOpen,
    processingDelete,
    deleteDataCountdown,
    deleteDataRunning,
    deleteAccountCountdown,
    deleteAccountRunning,
    logoutInsteadCountdown,
    logoutInsteadRunning,
    openDeleteDataDialog,
    closeDeleteDataDialog,
    openDeleteAccountDialog,
    closeDeleteAccountDialog,
    performDeleteUserData,
    performDeleteAccount,
    handleLogoutInstead,
  } = useDeleteAccount(currentUserDetails?.phoenixUserId, handleLogout, () =>
    settingsClosed(false),
  );

  const {
    handlePasswordField,
    togglePasswordVisibility,
    onSubmit,
    oldpassword,
    newpassword,
    confirmpassword,
    showPassword,
    showPassword2,
    showPassword3,
    errorMessage: passwordError,
  } = usePasswordChange(localStorage.getItem("phoenixLoginToken"));

  // QR Code Generation
  useEffect(() => {
    if (whatsAppQrCode) {
      const qrcodeElement = document.getElementById(
        "qrcode",
      ) as HTMLCanvasElement;
      if (qrcodeElement) {
        QRCode.toCanvas(
          qrcodeElement,
          whatsAppQrCode,
          {
            errorCorrectionLevel: "H",
            margin: 1,
            scale: 8,
            width: 256,
          },
          (error) => {
            if (error) console.error("Error generating QR code", error);
          },
        );
      }
    }
  }, [whatsAppQrCode]);

  // Sync Preferences (Save)
  const onSaveWhatsAppPreferences = useCallback(
    async (enabled: string[]) => {
      setChatSelectorLoader(true);
      try {
        await fetch(
          `${process.env.REACT_APP_SERVER}/api9/whatsapp/syncpreferences`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem(
                "phoenixLoginToken",
              )}`,
            },
            body: JSON.stringify({
              userId: await getWhatsAppUserId(),
              preferences: enabled,
            }),
          },
        );
        enqueueSnackbar("Selected chats are now smarter with Rectify Chat AI", {
          variant: "info",
          autoHideDuration: 3000,
        });
      } finally {
        setChatSelectorLoader(false);
      }
       saveToLocalStorage("userstate", "NotEnabled");

    },
    [setChatSelectorLoader],
  );

  const chooseAIModels = useCallback((selectedModel: any) => {
    const rectifyPremimumPage =
      "https://www.rectifychat.com/index.html#purchase";
    if (
      selectedModel.subscriptionType === "Premium" &&
      selectedModel.id === "gpt-oss:120b"
    ) {
      window.open(rectifyPremimumPage, "_blank");
    } else {
      setSelectAIModel(selectedModel.id);
    }
  }, []);

  const shouldShowAppLocal = useCallback(
    (appName: string) => {
      if (!isChatAIExtension) return true;
      return !!(
        host?.includes(appName.toLowerCase()) ||
        UPCOMING_PRO_HOSTS.includes(appName)
      );
    },
    [isChatAIExtension, host],
  );

  const settingDialogStyle = useMemo(() => {
    const style: any = { width: "53rem", maxWidth: "none", height: "25rem" };
    if (userUrl === process.env.REACT_APP_MS_TEAMS_HOST) {
      style.width = "75rem";
      style.height = "50rem";
    }
    return style;
  }, []);

  // Features state management
  const [fGrammar, setFGrammar] = useState(
    localStorage.getItem("grammarCheckEnabled") === "true",
  );
  const [fTranslate, setFTranslate] = useState(
    localStorage.getItem("translateEnabled") === "true",
  );
  const [fLang, setFLang] = useState(
    localStorage.getItem("translateLanguage") || "English",
  );

  const toggleGrammar = (e: any) => {
    setFGrammar(e.target.checked);
    localStorage.setItem("grammarCheckEnabled", e.target.checked.toString());
  };
  const toggleTranslate = (e: any) => {
    setFTranslate(e.target.checked);
    localStorage.setItem("translateEnabled", e.target.checked.toString());
  };
  const changeLang = (e: any) => {
    setFLang(e.target.value);
    localStorage.setItem("translateLanguage", e.target.value);
  };

  return (
    <div>
      <Dialog
        open={openSettings}
        onClose={() => settingsClosed(false)}
        className={classes.dialogBox}
        maxWidth={false}
        fullWidth
        PaperProps={{ style: { ...settingDialogStyle, zIndex: 9999999 } }}
      >
        <div className={classes.root}>
          <div
            className={classes.modelCloseButton}
            style={{ display: "flex", alignItems: "center", gap: "8px" }}
          >
            {value === getTabIndex("USER_PERSONAS") && (
              <IconButton
                size="small"
                onClick={() => setInformationTooltip(true)}
                sx={{
                  padding: "4px",
                  color: "var(--rectify-text-secondary, #aaa)",
                  transition: "color 0.15s ease",
                  "&:hover": {
                    color: "var(--rectify-text-primary, #4a82e1)",
                    backgroundColor: "var(--rectify-hover-bg, rgba(74,130,225,0.06))",
                  },
                }}
              >
                <HelpOutlineIcon sx={{ fontSize: "1.3rem" }} />
              </IconButton>
            )}
            <IconButton
              size="small"
              onClick={() => settingsClosed(false)}
              sx={{
                padding: "4px",
                borderRadius: "8px",
                color: "var(--rectify-text-secondary, #aaa)",
                transition: "all 0.15s ease",
                "&:hover": {
                  color: "#d32f2f",
                  backgroundColor: "rgba(211,47,47,0.06)",
                },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: "1.3rem" }} />
            </IconButton>
          </div>

          <UserPersonaInfo
            informationTooltip={informationTooltip}
            setInformationTooltip={setInformationTooltip}
          />

          {/* Tab icon animations */}
          <style>{`
            @keyframes tabSpin { 
              0% { transform: rotate(0deg); } 
              100% { transform: rotate(360deg); } 
            }
            @keyframes tabSparkle { 
              0%, 100% { transform: scale(1); opacity: 1; } 
              25% { transform: scale(1.3); opacity: 0.7; } 
              50% { transform: scale(0.9); opacity: 1; } 
              75% { transform: scale(1.2); opacity: 0.8; } 
            }
            @keyframes tabWiggle { 
              0%, 100% { transform: rotate(0deg); } 
              20% { transform: rotate(12deg); } 
              40% { transform: rotate(-12deg); } 
              60% { transform: rotate(8deg); } 
              80% { transform: rotate(-8deg); } 
            }
            @keyframes tabBounce { 
              0%, 100% { transform: translateY(0); } 
              30% { transform: translateY(-4px); } 
              50% { transform: translateY(0); } 
              70% { transform: translateY(-2px); } 
            }
            @keyframes tabFlip { 
              0% { transform: rotateY(0deg); } 
              100% { transform: rotateY(360deg); } 
            }
            @keyframes tabPulse { 
              0%, 100% { transform: scale(1); } 
              50% { transform: scale(1.2); } 
            }
            @keyframes tabSlideIn { 
              0% { transform: translateX(-6px); opacity: 0.4; } 
              100% { transform: translateX(0); opacity: 1; } 
            }
          `}</style>

          <Tabs
            orientation="vertical"
            variant="scrollable"
            value={value}
            onChange={handleChange}
            className={classes.tabs}
          >
            <Tab
              className={
                value === getTabIndex("ACCOUNT")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <SettingsIcon
                    style={
                      value === getTabIndex("ACCOUNT")
                        ? { animation: "tabSpin 0.6s ease-out" }
                        : undefined
                    }
                  />
                  <span>Account</span>
                </div>
              }
              {...a11yProps(getTabIndex("ACCOUNT"))}
            />
            <Tab
              className={
                value === getTabIndex("AI_PICKER")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <AutoAwesomeOutlinedIcon
                    style={
                      value === getTabIndex("AI_PICKER")
                        ? { animation: "tabSparkle 0.7s ease-in-out" }
                        : undefined
                    }
                  />
                  <span>AI Picker</span>
                </div>
              }
              {...a11yProps(getTabIndex("AI_PICKER"))}
            />
            <Tab
              className={
                value === getTabIndex("PERMISSIONS")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <CableOutlinedIcon
                    style={
                      value === getTabIndex("PERMISSIONS")
                        ? { animation: "tabWiggle 0.6s ease-in-out" }
                        : undefined
                    }
                  />
                  <span style={{ whiteSpace: "nowrap" }}>App Permissions</span>
                </div>
              }
              {...a11yProps(getTabIndex("PERMISSIONS"))}
            />
            {shouldShowAppLocal("whatsApp") &&
              connectedApps.includes("whatsApp") && (
                <Tab
                  className={
                    value === getTabIndex("CHAT_PREFERENCES")
                      ? classes.activeTab
                      : classes.defaultTab
                  }
                  label={
                    <div className={classes.accountIcon}>
                      <MarkUnreadChatAltOutlinedIcon
                        style={
                          value === getTabIndex("CHAT_PREFERENCES")
                            ? { animation: "tabBounce 0.5s ease" }
                            : undefined
                        }
                      />
                      <span>Chat Preferences</span>
                    </div>
                  }
                  {...a11yProps(getTabIndex("CHAT_PREFERENCES"))}
                  onClick={async () => {
                    setChatSelectorLoader(true);
                    try {
                      const userId = await getWhatsAppUserId();
                      const token = localStorage.getItem("phoenixLoginToken");
                      const [contactsRes, preferencesRes] = await Promise.all([
                        fetch(
                          `${process.env.REACT_APP_SERVER}/api9/whatsapp/syncContacts`,
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ userId }),
                          },
                        ).then((res) => res.json()),
                        fetch(
                          `${process.env.REACT_APP_SERVER}/api9/whatsapp/getpreferences`,
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ userId }),
                          },
                        ).then((res) => res.json()),
                      ]);
                      setChats(contactsRes.contacts);
                      setWaEnabled(preferencesRes.preferences);
                    } finally {
                      setChatSelectorLoader(false);
                    }
                  }}
                />
              )}
            <Tab
              className={
                value === getTabIndex("FEATURES")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <MiscellaneousServicesIcon
                    style={
                      value === getTabIndex("FEATURES")
                        ? { animation: "tabSpin 0.6s ease-out" }
                        : undefined
                    }
                  />
                  <span>Features</span>
                </div>
              }
              {...a11yProps(getTabIndex("FEATURES"))}
            />
            <Tab
              className={
                value === getTabIndex("USER_PERSONAS")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <PortraitIcon
                    style={
                      value === getTabIndex("USER_PERSONAS")
                        ? { animation: "tabFlip 0.6s ease" }
                        : undefined
                    }
                  />
                  <span>Persona</span>
                </div>
              }
              {...a11yProps(getTabIndex("USER_PERSONAS"))}
            />
            <Tab
              className={
                value === getTabIndex("SUBSCRIPTION")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <CardMembershipIcon
                    style={
                      value === getTabIndex("SUBSCRIPTION")
                        ? { animation: "tabPulse 0.5s ease" }
                        : undefined
                    }
                  />
                  <span>Subscription</span>
                </div>
              }
              {...a11yProps(getTabIndex("SUBSCRIPTION"))}
            />
            <Tab
              className={
                value === getTabIndex("ABOUTUS")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <InfoOutlinedIcon
                    style={
                      value === getTabIndex("ABOUTUS")
                        ? { animation: "tabPulse 0.5s ease" }
                        : undefined
                    }
                  />
                  <span>About Us</span>
                </div>
              }
              {...a11yProps(getTabIndex("ABOUTUS"))}
            />
            <Tab
              className={
                value === getTabIndex("ADVANCED_SETTINGS")
                  ? classes.activeTab
                  : classes.defaultTab
              }
              label={
                <div className={classes.accountIcon}>
                  <LabelImportantIcon
                    style={
                      value === getTabIndex("ADVANCED_SETTINGS")
                        ? { animation: "tabSlideIn 0.4s ease-out" }
                        : undefined
                    }
                  />
                  <span>Advanced</span>
                </div>
              }
              {...a11yProps(getTabIndex("ADVANCED_SETTINGS"))}
            />
          </Tabs>

          <TabPanel
            value={value}
            index={getTabIndex("ACCOUNT")}
            title="Account"
          >
            <div className={classes.parentLoggedInUserDetails}>
              <Accounts
                user={phoenixLoggedInUserDetail}
                handlePasswordField={handlePasswordField}
                togglePasswordVisibility={togglePasswordVisibility}
                onSubmit={onSubmit}
                oldpassword={oldpassword}
                newpassword={newpassword}
                confirmpassword={confirmpassword}
                showPassword={showPassword}
                showPassword2={showPassword2}
                showPassword3={showPassword3}
                errorMessage={passwordError}
              />
              <Box
                sx={{
                  marginTop: "auto",
                  pt: 2,
                  pb: 2,
                }}
              >
                <Button
                  variant="outlined"
                  onClick={handleLogout}
                  sx={{
                    textTransform: "capitalize",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    borderRadius: "10px",
                    borderColor: "rgba(211,47,47,0.3)",
                    color: "#d32f2f",
                    px: "20px",
                    py: "6px",
                    "&:hover": {
                      borderColor: "#d32f2f",
                      backgroundColor: "rgba(211,47,47,0.04)",
                    },
                  }}
                >
                  Logout
                </Button>
              </Box>
            </div>
          </TabPanel>

          <TabPanel
            value={value}
            index={getTabIndex("AI_PICKER")}
            title="Customize AI Behavior"
          >
            <div className={classes.selectAIModel}>
              <AI_Picker
                handleAiModel={chooseAIModels}
                activeModel={selectAIModel}
              />
            </div>
          </TabPanel>

          <TabPanel
            value={value}
            index={getTabIndex("PERMISSIONS")}
            className={classes.settingModalCloseBtn}
            title="Connect your apps with Rectify Chat AI here"
          >
            <div className={classes.appPermissionMainBox}>
              <AppPermissionRow
                appName="slack"
                displayName="Slack"
                Icon={icons.slackIcon}
                isConnected={connectedApps.includes("slack")}
                onConnect={() => appPermissionHandler("slack", { props })}
                onDisconnect={showDisconnectConfirmation}
                classes={classes}
              />
              <AppPermissionRow
                appName="whatsApp"
                displayName="Whatsapp"
                Icon={icons.whatsappIcon}
                isConnected={connectedApps.includes("whatsApp")}
                onConnect={() => {
                  if (userUrl !== process.env.REACT_APP_WHATSAPP_HOST)
                    window.open(process.env.REACT_APP_WHATSAPP_WEB, "_blank");
                  else handleWhatsAppConnect();
                }}
                onDisconnect={showDisconnectConfirmation}
                classes={classes}
              />
              <AppPermissionRow
                appName="googleChat"
                displayName="Google chat"
                Icon={icons.googleChatIcon}
                isConnected={connectedApps.includes("googleChat")}
                isConnecting={isUserConnecting}
                onConnect={() => appPermissionHandler("googleChat", { props })}
                onDisconnect={showDisconnectConfirmation}
                classes={classes}
                testIdSuffix="gChat"
              />
              <AppPermissionRow
                appName="teams"
                displayName="Teams"
                Icon={icons.teamsIcon}
                isConnected={connectedApps.includes("teams")}
                onConnect={() => appPermissionHandler("teams", { props })}
                onDisconnect={disconnectApp as any}
                classes={classes}
                endIcon={<icons.crownIcon />}
                testIdSuffix="_Cnnct_Bttn"
              />
              {shouldShowAppLocal("googleCalendar") && (
                <AppPermissionRow
                  appName="googleCalendar"
                  displayName="Google calendar"
                  Icon={SettingsIcon}
                  isConnected={connectedApps.includes("googleCalendar")}
                  onConnect={() => connectZoom("googleCalendar")}
                  onDisconnect={disconnectApp as any}
                  classes={classes}
                  testIdSuffix="GMeet"
                />
              )}
              {shouldShowAppLocal("googleDrive") && (
                <AppPermissionRow
                  appName="googleDrive"
                  displayName="Google drive"
                  Icon={SettingsIcon}
                  isConnected={connectedApps.includes("googleDrive")}
                  onConnect={openGoogleDrive}
                  onDisconnect={disconnectApp as any}
                  classes={classes}
                  testIdSuffix="Gdrive"
                />
              )}
            </div>
            {statusUpdate && !confirmDisconnectDialog && (
              <Box mt={2}>
                <Alert severity="warning">{statusUpdate}</Alert>
              </Box>
            )}
          </TabPanel>

          {shouldShowAppLocal("whatsApp") &&
            connectedApps.includes("whatsApp") && (
              <TabPanel
                value={value}
                index={getTabIndex("CHAT_PREFERENCES")}
                title="Select chats to enable the AI extension"
              >
                <ChatSelector
                  chatSelectorLoader={chatSelectorLoader}
                  chats={chats}
                  enabled={waEnabled}
                  onToggle={onToggleWa}
                  onSave={() => onSaveWhatsAppPreferences(waEnabled)}
                />
              </TabPanel>
            )}

          <TabPanel
            value={value}
            index={getTabIndex("FEATURES")}
            title="Features"
          >
            <Features
              state={{
                grammarCheckEnabled: fGrammar,
                translateEnabled: fTranslate,
                translateLanguage: fLang,
              }}
              userUrl={userUrl}
              grammarCheckEnabled={fGrammar}
              toggleGrammarCheck={toggleGrammar}
              handleLanguageChange={changeLang}
              languages={LANGUAGES}
              toggleTranslate={toggleTranslate}
            />
          </TabPanel>

          <TabPanel
            value={value}
            index={getTabIndex("USER_PERSONAS")}
            title="User Persona's"
          >
            {userUrl === process.env.REACT_APP_GCHAT_HOST ? (
              <UserPersona
                currentUserDetails={currentUserDetails}
                setTab={setValue}
                getTabIndex={getTabIndex}
              />
            ) : (
              <UserPersonaUpcoming/>
            )}
          </TabPanel>
          <TabPanel
            value={value}
            index={getTabIndex("SUBSCRIPTION")}
            title="Subscription"
          >
            <SettingsErrorBoundary fallbackMessage="Unable to load subscription details.">
              <Subscription telemetryCall={telemetryCall} />
            </SettingsErrorBoundary>
          </TabPanel>
          <TabPanel
            value={value}
            index={getTabIndex("ABOUTUS")}
            title="About Us"
          >
            <Aboutus />
          </TabPanel>

          <TabPanel
            value={value}
            index={getTabIndex("ADVANCED_SETTINGS")}
            title="Advanced Privacy"
          >
            <AdvancedPrivacyTab
              deleteDataDialogOpen={deleteDataDialogOpen}
              onCloseDeleteDataDialog={closeDeleteDataDialog}
              deleteDataRunning={deleteDataRunning}
              deleteDataCountdown={deleteDataCountdown}
              onPerformDeleteUserData={performDeleteUserData}
              deleteAccountDialogOpen={deleteAccountDialogOpen}
              onCloseDeleteAccountDialog={closeDeleteAccountDialog}
              deleteAccountRunning={deleteAccountRunning}
              deleteAccountCountdown={deleteAccountCountdown}
              onPerformDeleteAccount={performDeleteAccount}
              logoutInsteadRunning={logoutInsteadRunning}
              logoutInsteadCountdown={logoutInsteadCountdown}
              onLogoutInstead={handleLogoutInstead}
              processingDelete={processingDelete}
              onOpenDeleteDataDialog={openDeleteDataDialog}
              onOpenDeleteAccountDialog={openDeleteAccountDialog}
              onCloseSettings={() => settingsClosed(false)}
            />
          </TabPanel>
        </div>

        {/* External Dialogs */}
        <WhatsAppDialogs
          openQrModal={openWhatsappQrModal}
          onCloseQrModal={() => setOpenWhatsappQrModal(false)}
          qrCode={whatsAppQrCode}
          accountMismatchDialog={accountMismatchDialog}
          onCloseMismatchDialog={() => setAccountMismatchDialog(false)}
          onTryMismatchAgain={handleWhatsAppConnect}
          currentWhatsAppAccount={currentWhatsAppAccount}
        />

        <DisconnectConfirmDialog
          open={confirmDisconnectDialog}
          onClose={handleCancelDisconnect}
          appName={
            appToDisconnect
              ? APP_DISPLAY_NAMES[appToDisconnect] || appToDisconnect
              : ""
          }
          onConfirm={handleConfirmDisconnect}
        />
      </Dialog>
    </div>
  );
};

export default withStyles(RectifyAISettingStyle)(React.memo(RectifyAISettings));
