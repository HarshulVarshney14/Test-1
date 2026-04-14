import axios from "axios";

export default class MessagePoster {
  static async post(...postParams: any[]) {
    return new Promise(async (resolve, reject) => {
      const [
        email,
        channels,
        message,
        files,
        fromUser,
        fromChannel,
        fromPlatform,
        rectifyAIId,
        source,
        nativeMessageId,
        isHyperMessage,
      ] = postParams;
      await axios
        .post(
          `${process.env.REACT_APP_SERVER}/api3/app/postMessage`,
          {
            email,
            channels,
            message,
            files,
            fromUser,
            fromChannel,
            fromPlatform,
            rectifyAIId,
            source,
            nativeMessageId,
            isHyperMessage,
          },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem(
                "phoenixLoginToken",
              )}`,
            },
          },
        )
        .then((resp) => resolve(resp))
        .catch((err) => reject(err));
    });
  }
}
