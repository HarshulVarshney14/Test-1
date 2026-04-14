import { useState, useCallback } from "react";
import { enqueueSnackbar } from "notistack";

export const usePasswordChange = (loginToken: string | null) => {
  const [passwordState, setPasswordState] = useState({
    oldpassword: "",
    newpassword: "",
    confirmpassword: "",
    showPassword: false,
    showPassword2: false,
    showPassword3: false,
    errorMessage: "",
  });

  const handlePasswordField = useCallback(
    (prop: string) => (event: any) => {
      setPasswordState((prev) => ({ ...prev, [prop]: event.target.value }));
    },
    [],
  );

  const togglePasswordVisibility = useCallback(
    (prop: string) => () => {
      setPasswordState((prev) => ({
        ...prev,
        [prop]: !prev[prop as keyof typeof prev],
      }));
    },
    [],
  );

  const setErrorMessage = useCallback((msg: string) => {
    setPasswordState((prev) => ({ ...prev, errorMessage: msg }));
  }, []);

  const onSubmit = useCallback(
    async (event: any) => {
      event.preventDefault();
      const { oldpassword, newpassword, confirmpassword } = passwordState;

      let message = "";
      if (oldpassword === "") message = "Current Password should not be empty";
      else if (newpassword === "") message = "New Password should not be empty";
      else if (confirmpassword === "")
        message = "Confirm Password should not be empty";
      else if (newpassword !== confirmpassword)
        message = "New Password should match with the Retype password";
      else if (newpassword.match(/[\s,'']/))
        message = "Spaces should not allowed";

      const passwordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/;
      const isValid = (p: string) => p.length > 7 && p.match(passwordRegex);

      if (message) {
        setErrorMessage(message);
        return;
      }

      if (
        isValid(oldpassword) &&
        isValid(newpassword) &&
        isValid(confirmpassword)
      ) {
        try {
          const response = await fetch(
            `${process.env.REACT_APP_SERVER}/api/changePassword`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${loginToken}`,
              },
              body: JSON.stringify({
                email: localStorage.getItem("LoginEmail"),
                oldPassword: oldpassword,
                newPassword: newpassword,
              }),
            },
          );

          if (response.status === 200) {
            enqueueSnackbar("Password changed successfully", {
              variant: "info",
              autoHideDuration: 3000,
            });
            setPasswordState((prev) => ({
              ...prev,
              oldpassword: "",
              newpassword: "",
              confirmpassword: "",
              errorMessage: "",
            }));
          } else if (response.status === 400) {
            setErrorMessage("Please enter the correct old Password.");
          }
        } catch (error) {
          console.error("Password change error", error);
        }
      } else {
        setErrorMessage(
          "Please enter a strong password (8+ chars, with upper, lower, digits, and special chars)",
        );
      }
    },
    [passwordState, loginToken, setErrorMessage],
  );

  return {
    ...passwordState,
    handlePasswordField,
    togglePasswordVisibility,
    onSubmit,
    setErrorMessage,
  };
};
