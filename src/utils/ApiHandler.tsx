const BASE_URL = process.env.REACT_APP_SERVER;
export const apihandler = async (requestMethod, data): Promise<any> => {
  const loginEmail = localStorage.getItem("LoginEmail");
  let token = localStorage.getItem("phoenixLoginToken");
  if (!token || token === "null" || !loginEmail) {
    return Promise.reject(new Error("UNAUTHORIZED"));
  }
  let method = requestMethod;
  let bodyData;

  const urls = {
    //Rooms Urls
    savelabel: "api9/storeMessages",
    getlabel: `api9/chatLabels?email=${loginEmail}`,
    updatelabel: `api9/storeMessages`,
  };
  let requestUrl = urls[data.request];

  try {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    if (requestMethod === "POST") {
      bodyData = {
        email: loginEmail,
        openChatId: data.openChatId,
        label: data.label,
        platform: data.platform || "googleChat",
        shouldExport: data.shouldExport || false,
      };
    }
    if (requestMethod === "PUT") {
      method = "POST";
      bodyData = {
        email: loginEmail,
        openChatId: data.openChatId,
        label: data.label,
        platform: data.platform || "googleChat",
        shouldExport: data.shouldExport || false,
      };
    }
    const methodAllowsBody = ["POST", "PUT", "PATCH"].includes(requestMethod);
    const options: RequestInit = {
      headers: headers,
      method: method,
      ...(methodAllowsBody && bodyData && { body: JSON.stringify(bodyData) }),
    };
    const response = await fetch(`${BASE_URL}/${requestUrl}`, options);
    const json = await response.json();
    if (!response.ok) {
      // API responded with error status (404, 500)
      let errorMessage = "API error";
      if (response.status === 400) {
        if (data.request === "getlabel") {
          errorMessage = "LABELS_NOT_FOUND";
        } else if (
          json.message &&
          json.message.includes("Cannot change label within 1 hours")
        ) {
          errorMessage = json.message;
        } else {
          errorMessage = "BAD_REQUEST";
        }
      } else if (response.status === 401) {
        errorMessage = "UNAUTHORIZED";
      } else if (response.status === 403) {
        errorMessage = "FORBIDDEN";
      } else if (response.status === 500) {
        errorMessage = "SERVER_ERROR";
      }
      const err = new Error(errorMessage);
      (err as any).status = response.status;
      (err as any).response = json;
      throw err;
    }

    return json;
  } catch (err) {
    console.error("API call error: ", err);
    return Promise.reject(err);
  }
};
export const apihandlerForPersonas = async (
  requestMethod,
  data,
): Promise<any> => {
  const loginEmail = localStorage.getItem("LoginEmail");
  let token = localStorage.getItem("phoenixLoginToken");
  if (!token || token === "null" || !loginEmail) {
    return Promise.reject(new Error("UNAUTHORIZED"));
  }
  let method = requestMethod;
  let bodyData;
  const urls = {
    createPersona: "api9/personas",
    getAllPersonas: `api9/personas?email=${loginEmail}`,
    getActivePersona: `api9/personas/active?email=${loginEmail}`,
    setActivePersona: `api9/personas/active`,
    editPersona: `api9/personas/${data.personaDetails?.personaId}`,
    deletePersona: `api9/personas/${data?.personaDetails?.personaId}`,
    getPersonalityQuestions: `api9/personas/questions`,
    getChatsByLabel: `api9/chatLabels/${data.labelName}?email=${loginEmail}`,
    storeMessages: "api9/storeMessages",
    storeMultipleChatsMessages: "api9/storeMultipleChatsMessages",
    getPreparationStatus: `api9/personas/preparation-status/${data.taskId}`,
    updateTraining: `api9/personas/training/${data.personaId}`,
    getAvailableChats: `api9/googleChat/availableChats?email=${loginEmail}`,
    getAllselectedChatsFromLabels: `api9/chatLabels/?email=${loginEmail}`,
    abortTraining: `api9/train/abort`,
    personalAiOptionsTones: `api9/chat/personalAiOption?tone=${data.tone}`,
    personalAiOptionsRole: `api9/chat/personalAiOption?role=${data.role}`,
    personalAiOptionsSmartFill: `api9/chat/personalAiOption?smartFill=true`,
    personalAiOptionsDescription: `api9/chat/personalAiOption?description=${data.description}`,
    generatePersonalityQuestions: `api9/personas/generateQuestions`,
    uploadPersonaDocuments: `api9/personas/uploadDocuments`,
    deletePersonaDocument: `api9/personas/${data.personaId}/documents/${data.fileName}`,
    // --- NEW endpoints for training queue management ---
    // returns queued + in-progress trainings for current user (uses email query param)
    getActiveTrainings: `api9/train/list?userId=${data.userId}`,
    // delete a queued job by id (jobId expected in data.jobId)
    deleteTraining: `api9/train/delete/${data.jobId}`,
    // --- Versioning / rollback endpoints ---
    getPersonaVersions: `api9/personas/${data.personaId}/versions?email=${loginEmail}&userId=${data.userId}`,
    rollbackPersonaVersion: `api9/personas/${data.personaId}/rollback`,
    getTrainingStatus: `api9/personas/${data.personaId}/training-status?email=${loginEmail}&userId=${data.userId}`,
    // Pool readiness polling — fallback when Colab→Node HTTP callback fails
    poolStatus: `api9/personas/${data.personaId}/pool-status?userId=${data.userId}`,
    //-----payment related endpoints (new /api10/payment/* paths)-----//
    getUpgradePlanRequest: `api10/payment/create-payment`,
    verifyPayment: `api10/payment/payment-status?session_id=${data.sessionId}`,
    billingInfoRequest: `api10/payment/billing-information`,
    planStatus: `api10/payment/plan-status`,
    cancelPlan: `api10/payment/cancel-plan`,
    abortPrepTask: `api9/personas/preparation-status/${data.taskId}/abort`,
  };

  let requestUrl = urls[data.request];
  if (!requestUrl) {
    console.error("Invalid request type:", data.request);
    throw new Error(`Invalid request type: ${data.request}`);
  }
  try {
    if (
      requestMethod === "POST" ||
      requestMethod === "PUT" ||
      requestMethod === "PATCH"
    ) {
      if (data.request === "uploadPersonaDocuments") {
        bodyData = data.formData;
      } else if (data.request === "storeMessages") {
        bodyData = {
          email: loginEmail,
          openChatId: data.openChatId,
          label: data.label,
          platform: data.platform || "googleChat",
          shouldExport: data.shouldExport || false,
        };
      } else if (data.request === "storeMultipleChatsMessages") {
        bodyData = {
          email: loginEmail,
          chatIds: data.chatIds,
          label: data.label,
          platform: data.platform || "googleChat",
          messageLimit: data.messageLimit,
          personaName: data.personaName,
          personaDescription: data.personaDescription,
          tone: data.tone,
          role: data.role,
          traits: data.traits,
          trainingMode: data.trainingMode,
          generateQuestions: data.generateQuestions ?? true,
          isFollowUp: data.isFollowUp ?? false,
          previousQandA: data.previousQandA ?? [],
        };
      } else if (data.request === "updateTraining") {
        bodyData = {
          email: loginEmail,
          userId: data.userId,
          ...(data.incremental !== undefined && { incremental: data.incremental }),
          ...(data.trainingDelta !== undefined && { trainingDelta: data.trainingDelta }),
        };
      } else if (data.request === "rollbackPersonaVersion") {
        bodyData = {
          email: loginEmail,
          // userId may be undefined if currentUserDetails hasn't loaded yet;
          // fall back to localStorage so the rollback never 400s due to missing userId
          userId: data.userId || localStorage.getItem("phoenixUserId") || loginEmail,
          version: data.version,
        };

      } else if (data.request === "abortTraining") {
        bodyData = {
          email: loginEmail,
          userId: data.userId,
          personaId: data.personaId,
          jobid: data.jobid,
        };
      } else if (data.request === "generatePersonalityQuestions") {
        bodyData = {
          email: loginEmail,
          label: data.label,
          role: data.role,
          tone: data.tone,
          personaName: data.personaName,
          personaDescription: data.personaDescription,
          previousQandA: data.previousQandA,
          isFollowUp: data.isFollowUp || (data.previousQandA ? true : false),
        };
      } else if (
        data.request === "createPersona" ||
        data.request === "editPersona"
      ) {
        if (data.personaDetails)
          bodyData = { ...data.personaDetails, email: loginEmail };
      } else if (
        data.request === "personalAiOptionsTones" ||
        data.request == "personalAiOptionsRole" ||
        data.request == "personalAiOptionsDescription" ||
        data.request == "personalAiOptionsSmartFill"
      ) {
        bodyData = {
          isExternal: true,
          domain: window.location.host,
          chatId: data.chatId,
          userId: data.userId,
      
          personaId: data.personaId,
          modelType: data.modelType,
          email: localStorage.getItem("LoginEmail"),
          state: "appsAIResponse",
          label: data.label,
          name: data.name,
          role: data.role,
        };
      } else if (data.request === "getUpgradePlanRequest") {
        bodyData = {
          returnUrl: data.returnUrl || window.location.href,
        };
      } else if (data.request === "billingInfoRequest") {
        bodyData = {
          returnUrl: data.returnUrl || window.location.href,
        };
      } else if (data.request === "cancelPlan") {
        bodyData = {}; // No request body needed per spec
      } else if (data.request === "abortPrepTask") {
        bodyData = {
          email: loginEmail,
          taskId: data.taskId,
        };
      } else {
        if (data.personaDetails)
          bodyData = {
            ...data.personaDetails,
            email: loginEmail,
            isActive: data.personaDetails.isActive,
          };
      }
    } else {
      // GET or other no-body methods
      if (data.personaDetails) bodyData = data.personaDetails;
      if (bodyData) bodyData["email"] = loginEmail;
      else bodyData = { email: loginEmail, userId: data.userId };
    }

    // DELETE-specific body handling (for deleteTraining we include jobId + userId for safety)
    if (requestMethod === "DELETE") {
      if (data.request === "deletePersona") {
        // body still includes email + personaId (server may also expect personaId from URL)
        bodyData = {
          email: loginEmail,
          userId: data.personaDetails?.userId,
          jobId: data.personaDetails?.jobId,
        };
      } else if (data.request === "deleteTraining") {
        // body still includes email + userId (server may also expect jobId from URL)
        bodyData = {
          email: loginEmail,
          userId: data.userId,
          jobId: data.jobId,
        };
      } else {
        bodyData = { email: loginEmail };
      }
    }

    const headers: any = {
      Authorization: `Bearer ${token}`,
    };
    if (!(bodyData instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }
    const methodAllowsBody = ["POST", "PUT", "PATCH", "DELETE"].includes(
      requestMethod,
    );
    const options: RequestInit = {
      headers: headers,
      method: method,
      ...(methodAllowsBody &&
        bodyData && {
          body:
            bodyData instanceof FormData ? bodyData : JSON.stringify(bodyData),
        }),
    };
    const response = await fetch(`${BASE_URL}/${requestUrl}`, options);
    const json = await response.json();
    if (!response.ok) {
      // API responded with error status (404, 500)
      const err = new Error(json?.message || "API error");
      (err as any).status = response.status;
      (err as any).response = json;
      throw err;
    }
    return json;
  } catch (err) {
    console.error("API call error: ", err);
    return Promise.reject(err);
  }
};
export const apihandlerForAccountOperations = async (
  requestMethod,
  data,
): Promise<any> => {
  const loginEmail = localStorage.getItem("LoginEmail");
  let token = localStorage.getItem("phoenixLoginToken");
  let method = requestMethod;
  let bodyData;

  const urls = {
    deleteAccount: `api10/user/account/delete`,
    deleteUserData: `api10/user/data/delete`,
  };

  let requestUrl = urls[data.request];
  if (!requestUrl) {
    console.error("Invalid request type:", data.request);
    throw new Error(`Invalid request type: ${data.request}`);
  }

  try {
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    if (requestMethod === "POST" || requestMethod === "DELETE") {
      bodyData = {
        email: loginEmail,
        whatsappUserId: data.whatsappUserId,
        confirm: data.confirm,
        userId: data.userId,
        dryRun: data.dryRun || false,
      };
    }

    const methodAllowsBody = ["POST", "DELETE"].includes(requestMethod);
    const options: RequestInit = {
      headers: headers,
      method: method,
      ...(methodAllowsBody && bodyData && { body: JSON.stringify(bodyData) }),
    };

    const response = await fetch(`${BASE_URL}/${requestUrl}`, options);
    const json = await response.json();
    if (!response.ok) {
      // API responded with error status (404, 500)
      const err = new Error(json?.message || "API error");
      (err as any).status = response.status;
      (err as any).response = json;
      throw err;
    }
    if (data.request === "deleteAccount" && response.ok)
      data.logout("Your account is deleted"); // Call logout function after successful account operation

    return json;
  } catch (err) {
    console.error("API call error: ", err);
    return Promise.reject(err);
  }
};
