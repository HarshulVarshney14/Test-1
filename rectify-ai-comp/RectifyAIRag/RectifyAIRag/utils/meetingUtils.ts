export const parseMeetingsFromRegex = (text: string) => {
  const meetingRegex =
    /-\s*Title:\s*(.+?)\s*-\s*Date:\s*(.+?)(?:\s*-\s*Time:\s*(.+?))?(?:\s*-\s*Description:\s*([\s\S]*?))?(?=\s*-\s*Title:|$)/g;

  const matches = [];
  let match;

  while ((match = meetingRegex.exec(text)) !== null) {
    if (match[1]) {
      matches.push({
        title: match[1]?.trim(),
        date: match[2]?.trim(),
        time: match[3]?.trim() || "Not specified",
        description: match[4]?.trim() || "",
      });
    }
  }

  return matches;
};
