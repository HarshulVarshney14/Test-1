import axiosClient from "./axiosClient";



export const saveLabelName = (submitedForm) => {
  return axiosClient.post("api9/storeMessages", {
    email: submitedForm.email,
    openChatId: submitedForm.openChatId,
    label: submitedForm.label,
    platform: submitedForm.platform || "googleChat",
    shouldExport: false,
  });
};


export const updateLabelName = (submitedForm:any) => {

  return axiosClient.post("api9/storeMessages", {
    email: submitedForm.email,
    openChatId: submitedForm.openChatId,
    label: submitedForm.label,
    platform: submitedForm.platform || "googleChat",
    shouldExport: false,
  });
};






