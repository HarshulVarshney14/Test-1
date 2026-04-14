import {
  generateRandomString,
  generateSha256Base64Url,
} from "@rectify-ai/rectify-ai-utilities/helpers/pkce";

export const TeamsAuth = async function (self: any) {
  const codeVerifier = generateRandomString();
  const codeChallenge = await generateSha256Base64Url(codeVerifier);
  localStorage.setItem("LTR_pkce_verifier", codeVerifier);

  let redirectUri = `${process.env.REACT_APP_SERVER}/home`;

  // future reference
  //let authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?code_challenge_method=S256&code_challenge=${codeChallenge}&client_id=${process.env.REACT_APP_TEAMS_CLIENT_ID}
  //&response_type=code&redirect_uri=${redirectUri}&scope=Channel.ReadBasic.All%20ChannelMessage.Read.All%20User.Read%20Mail.Read%20User.Read.All%20openid%20profile%20email%20offline_access&state=TEAMS_CONNECT`;
  let authUrl = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?code_challenge_method=S256&code_challenge=${codeChallenge}&client_id=${process.env.REACT_APP_TEAMS_CLIENT_ID}&response_type=code&redirect_uri=${redirectUri}&scope=ChannelMessage.Read.All User.Read Mail.Read offline_access openid profile email&state=TEAMS_CONNECT`;

  let windowResponse = window.open(
    authUrl,
    "_TeamsLogin",
    "width=600,height=600",
  );

  const handler = async (event: MessageEvent) => {
    if (event.origin !== process.env.REACT_APP_SERVER) return; // security check
    if (event.data.app === "teams") {
      const payload = event.data;
      const email = localStorage.getItem("LoginEmail");
      const token = localStorage.getItem("phoenixLoginToken");
      payload.codeVerifier = codeVerifier;
      payload.codeChallenge = codeChallenge;
      payload.email = email;
      let apiUrl = `${process.env.REACT_APP_SERVER}/api10/teams/verify-code`;

      await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      self.props.callGetConnctedApps(true);
      window.removeEventListener("message", handler);
      localStorage.removeItem("LTR_pkce_verifier");
    }
  };

  window.addEventListener("message", handler);
};
