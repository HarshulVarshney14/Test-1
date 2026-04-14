import React from "react";
import ractify_logo from "../../assets/icon48.png";


interface SnackbarMessageWithIconProps {
  printMessage: string;
}

const SnackbarMessageWithLogo: React.FC<SnackbarMessageWithIconProps> = ({
  printMessage,
}) => {
  return (
    <span
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      }}
    >
      <span style={{ boxSizing: "border-box" }}>
        <img
          src={ractify_logo}
          alt=""
          style={{
            width: "15px",
            height: "15px",
            marginTop: "6px",
            marginRight: "7px",
          }}
        />
      </span>
      {printMessage}
    </span>
  );
};

export default SnackbarMessageWithLogo;
