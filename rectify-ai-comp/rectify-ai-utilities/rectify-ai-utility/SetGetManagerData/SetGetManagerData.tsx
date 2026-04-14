class driveManager {
  private static details: any;
  static setDetails(details: any) {
    driveManager.details = details;
  }
  static getDetails() {
    return driveManager.details;
  }
}

class GoogleProviderManager {
  private static Data: string;
  static setGoogleProvider(Data: string) {
    GoogleProviderManager.Data = Data;
  }
  static getGoogleProvider() {
    return GoogleProviderManager.Data;
  }
}
class GoogleDataManager {
  private static Data: any;
  static setGoogleData(Data: any) {
    GoogleDataManager.Data = Data;
  }
  static getGoogleData() {
    return GoogleDataManager.Data;
  }
}

class LoginUserManager {
  private static Data: any;
  static setLoginUser(Data: any) {
    LoginUserManager.Data = Data;
  }
  static getLoginUser() {
    return LoginUserManager.Data;
  }
}
class ChatUsersManager {
  private static Data: any;
  static setChatUsers(Data: any) {
    ChatUsersManager.Data = Data;
  }
  static getChatUsers() {
    return ChatUsersManager.Data;
  }
}

class ConversionChatsManager {
  private static Data: any;
  static setConversionChats(Data: any) {
    ConversionChatsManager.Data = Data;
  }
  static getConversionChats() {
    return ConversionChatsManager.Data;
  }
}

class PhoenixChatRoom {
  private static Data: any;
  static setPhoenixChatRoom(Data: any) {
    PhoenixChatRoom.Data = Data;
  }
  static getPhoenixChatRoom() {
    return PhoenixChatRoom.Data;
  }
}

export default {
  ConversionChatsManager,
  PhoenixChatRoom,
  driveManager,
  GoogleProviderManager,
  GoogleDataManager,
  LoginUserManager,
  ChatUsersManager,
};
