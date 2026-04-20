import { createMMKV } from 'react-native-mmkv';
import { Config } from '../../constants';

const ENCRYPTION_KEY = Config.storage.ENCRYPTION_KEY;

export const mmkv = createMMKV({
  id: Config.storage.ENCRYPTION_ID,
  encryptionKey: ENCRYPTION_KEY,
});
