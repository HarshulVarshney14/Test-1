import { isMsTeams } from "../../utils/getCurrentHost";

const GrammarErrorStyle = {
  // Grammar Error Highlights
  grammarErrorTypo: {
    textDecoration: "underline",
    textDecorationColor: "red",
    textDecorationStyle: "wavy",
    cursor: "pointer",
    position: "relative",
  },
  grammarErrorOther: {
    textDecoration: "underline",
    textDecorationColor: "blue",
    textDecorationStyle: "wavy",
    cursor: "pointer",
    position: "relative",
  },
  // Anchor Element for Selection Dropdown
  grammarAnchorElement: {
    position: "absolute",
    width: "1px",
    height: "1px",
    pointerEvents: "none",
  },
  // Popover Styles
  grammarPopoverPaper: {
    maxWidth: "300px",
    padding: "6px 8px",
  },
  grammarPopoverTitle: {
    marginBottom: "5px",
    fontWeight: "bold",
  },
  grammarPopoverMessage: {
    marginBottom: "5px",
    display: "block",
  },
  grammarPopoverListItem: {
    padding: "3px 8px",
  },
  grammarPopoverListText: {
    margin: 0,
  },
  // Suggestion Dropdown Styles
  grammarSuggestionPopper: {
    zIndex: 2147483647,
  },
  grammarSuggestionPaper: {
    maxWidth: "250px",
    maxHeight: "250px",
    overflow: "auto",
    backgroundColor: "var(--rectify-bg-primary, #fff)",
    border: "1px solid var(--rectify-border, #ccc)",
    marginBottom: "20px",
    zIndex: 2147483647,
  },
  grammarSuggestionHeader: {
    opacity: 1,
    fontSize: isMsTeams() ? "20px !important" : "14px",
    padding: "4px 6px 4px 6px",
    backgroundColor: "#4a82e1",
    color: "#fff",
  },
  grammarSuggestionHeaderText: {
    fontWeight: "bold",
    fontSize: isMsTeams() ? "20px !important" : "14px",
    marginLeft: isMsTeams() ? "0px" : "7px",
  },
  grammarSuggestionItem: {
    padding: "4px 12px",
    fontSize: isMsTeams() ? "20px !important" : "14px",
    minHeight: "auto",
    backgroundColor: "transparent",
    color: "var(--rectify-text-primary, #333)",
  },
  grammarSuggestionTextBold: {
    fontWeight: "bold",
    color: "var(--rectify-text-link, #1976d2)",
  },
  grammarSuggestionTextBlue: {
    color: "rgb(240 159 57 / 99%)",
  },
  grammarSuggestionListText: {
    margin: 0,
    fontSize: "10px",
    lineHeight: "1.5",
    color: "var(--rectify-text-secondary, #888)",
  },
  grammarSuggestionIcon: {
    marginLeft: "auto",
    fontSize: "12px",
    color: "var(--rectify-text-link, #1976d2)",
    marginTop: "3px",
  },
  grammarSuggestionItemHover: {
    backgroundColor: "var(--rectify-hover-bg, rgba(0, 0, 0, 0.04)) !important",
  },
};

export default GrammarErrorStyle;
