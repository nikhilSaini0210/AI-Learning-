import { config } from "../config";
import type { RememberData } from "../types";

class StorageService {
  public getItemFromStorage(key: string) {
    try {
      const item = localStorage.getItem(key);
      return item;
    } catch (error) {
      console.error("Failed to get item from storage: ", error);
      return null;
    }
  }

  public setItemToStorage(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.error("Failed to set item to storage:", error);
    }
  }

  public removeItemFromStorage(key: string) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error("Failed to remove item from storage:", error);
    }
  }

  public saveTokenToStorage(token: string, sessionId: string) {
    try {
      localStorage.setItem(config.storageKeys.accessToken, token);
      localStorage.setItem(config.storageKeys.sessionId, sessionId);
    } catch (error) {
      console.error("Failed to save tokens to storage: ", error);
    }
  }

  public clearTokenFromStorage() {
    try {
      localStorage.removeItem(config.storageKeys.accessToken);
      localStorage.removeItem(config.storageKeys.sessionId);
    } catch (error) {
      console.error("Failed to clear tokens from storage: ", error);
    }
  }

  public saveRememberMeToStorage(email: string, password: string) {
    try {
      const data: RememberData = {
        email: email,
        password: btoa(password),
        savedAt: Date.now(),
      };
      localStorage.setItem(
        config.storageKeys.rememberedCredentials,
        JSON.stringify(data)
      );
    } catch (error) {
      console.error("Failed to save remember me to storage: ", error);
    }
  }

  public clearRemembermeToStorage() {
    try {
      localStorage.removeItem(config.storageKeys.rememberedCredentials);
    } catch (error) {
      console.error("Failed to clear remember me to storage: ", error);
    }
  }
}

export const storageService = new StorageService();
