/**
 * Formats a date string into a human-readable locale date string.
 * @param dateStr - An ISO date string or any value parseable by `new Date()`
 * @returns Formatted date (e.g. "April 1, 2026") or "-" if the input is invalid/empty
 */
export const dateFormater = (dateStr: string | undefined | null): string => {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "-";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const getUserName = (
  id: string,
  conversationDetails: any,
  currentUserId: string,
  usersState: any[],
): string => {
  let msgSenderName;

  if (conversationDetails.external && conversationDetails.chatRoom) {
    conversationDetails.participants.forEach((participant: any) => {
      if (id === participant._id) {
        msgSenderName = participant.alias;
      }
    });
    return msgSenderName || id;
  } else if (conversationDetails.external) {
    msgSenderName = conversationDetails.participants.name;
    return msgSenderName;
  }

  if (id === currentUserId) {
    return "You:";
  }

  const [user] = usersState.filter((user) => user.phoenixUserId === id);

  return user ? `${user.name}:` : id;
};

export const getMessageData = (msgData: any): string => {
  return msgData?.card?.content || msgData?.content || "";
};

export const getLastNMessages = (
  messages: any[],
  conversationDetails: any,
  currentUserId: string,
  usersState: any[],
  n: number = 15,
): string => {
  try {
    const getMessagesLength = messages.length;
    const window =
      getMessagesLength > n
        ? messages.slice(-n)
        : messages.slice(-getMessagesLength);

    console.debug(
      `[chatUtils] getLastNMessages | total=${getMessagesLength} window=${window.length} n=${n}`,
    );

    // ── Filter: skip tombstone / deleted messages ──
    let skippedNull = 0,
      skippedDeletedTime = 0,
      skippedTombstone = 0,
      skippedIsDeleted = 0,
      skippedEmptyContent = 0;

    const filtered = window.filter((msgData, idx) => {
      if (!msgData) {
        skippedNull++;
        console.debug(`[chatUtils] SKIP[${idx}] reason=null_entry`);
        return false;
      }
      if (msgData.deletedTime) {
        skippedDeletedTime++;
        console.debug(
          `[chatUtils] SKIP[${idx}] reason=deletedTime | deletedTime=${msgData.deletedTime}` +
            ` | user=${JSON.stringify(msgData.user)} | content=${String(msgData.content ?? "").slice(0, 40)}`,
        );
        return false;
      }
      if (msgData.t === "rm") {
        skippedTombstone++;
        console.debug(
          `[chatUtils] SKIP[${idx}] reason=rocket_tombstone(t=rm) | user=${JSON.stringify(msgData.user)}`,
        );
        return false;
      }
      if (msgData.isDeleted === true) {
        skippedIsDeleted++;
        console.debug(
          `[chatUtils] SKIP[${idx}] reason=isDeleted=true | user=${JSON.stringify(msgData.user)}`,
        );
        return false;
      }
      const content = msgData?.card?.content || msgData?.content || "";
      if (!content || !content.trim()) {
        skippedEmptyContent++;
        console.debug(
          `[chatUtils] SKIP[${idx}] reason=empty_content | keys=${Object.keys(msgData).join(",")}` +
            ` | user=${JSON.stringify(msgData.user)} | t=${msgData.t}`,
        );
        return false;
      }
      return true;
    });

    console.debug(
      `[chatUtils] filter summary | kept=${filtered.length}/${window.length}` +
        ` | skipped: null=${skippedNull} deletedTime=${skippedDeletedTime}` +
        ` tombstone=${skippedTombstone} isDeleted=${skippedIsDeleted} emptyContent=${skippedEmptyContent}`,
    );

    // ── Map: resolve sender name + message content ──
    const lastMessages = filtered.map((msgData, idx) => {
      const senderLabel = getUserName(
        msgData.user,
        conversationDetails,
        currentUserId,
        usersState,
      );
      const content = getMessageData(msgData);
      // If getUserName returned the raw id (undefined coerced to string), replace with fallback
      const safeSender =
        senderLabel === "undefined" || !senderLabel ? "Unknown" : senderLabel;

      if (senderLabel === "undefined" || !senderLabel) {
        console.debug(
          `[chatUtils] WARN[${idx}] sender resolved to undefined | user=${JSON.stringify(msgData.user)}` +
            ` | content="${content.slice(0, 40)}"`,
        );
      }

      return safeSender + content;
    });

    console.debug(
      `[chatUtils] final context messages: ${lastMessages.length} | joined length: ${lastMessages.join().length}`,
    );

    return lastMessages.join();
  } catch (err) {
    console.error("[chatUtils] Error in getLastNMessages:", err);
    return "";
  }
};

/**
 * @deprecated Use getLastNMessages with n parameter instead
 */
export const getLastTenMessages = (
  messages: any[],
  conversationDetails: any,
  currentUserId: string,
  usersState: any[],
): string =>
  getLastNMessages(
    messages,
    conversationDetails,
    currentUserId,
    usersState,
    10,
  );
