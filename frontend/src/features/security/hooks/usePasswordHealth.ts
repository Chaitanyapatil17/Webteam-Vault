import { useState, useEffect, useMemo } from 'react';
import { useVaultData } from '../../vault/hooks/useVaultData';
import { useVaultStore } from '../../vault/stores/useVaultStore';
import { decryptSecrets } from '../../vault/services/vaultCrypto';
import { DecryptedSecrets } from '../../../types';
import {
  evaluateVaultHealth,
  DEFAULT_OLD_PASSWORD_DAYS,
} from '../services/healthEvaluator';

export function usePasswordHealth() {
  const { items, isLoadingItems } = useVaultData();
  const { vaultKey, isUnlocked } = useVaultStore();

  const [decryptedMap, setDecryptedMap] = useState<Map<string, DecryptedSecrets>>(new Map());
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [oldAgeDays, setOldAgeDays] = useState(DEFAULT_OLD_PASSWORD_DAYS);

  // In-memory decryption of login items
  useEffect(() => {
    if (!isUnlocked || !vaultKey || items.length === 0) {
      setDecryptedMap(new Map());
      return;
    }

    let isMounted = true;
    setIsDecrypting(true);

    const loginItems = items.filter((i) => i.type === 'LOGIN' && i.encryptedData);

    const decryptAll = async () => {
      const map = new Map<string, DecryptedSecrets>();

      await Promise.all(
        loginItems.map(async (item) => {
          try {
            const secrets = await decryptSecrets<DecryptedSecrets>(item.encryptedData, vaultKey);
            map.set(item.id, secrets);
          } catch {
            // Decryption failure for specific item
          }
        })
      );

      if (isMounted) {
        setDecryptedMap(map);
        setIsDecrypting(false);
      }
    };

    decryptAll();

    return () => {
      isMounted = false;
    };
  }, [items, vaultKey, isUnlocked]);

  // Memoized health calculation
  const healthData = useMemo(() => {
    return evaluateVaultHealth(items, decryptedMap, oldAgeDays);
  }, [items, decryptedMap, oldAgeDays]);

  return {
    summary: healthData.summary,
    reports: healthData.reports,
    reusedClusters: healthData.reusedClusters,
    isLoading: isLoadingItems || isDecrypting,
    isUnlocked,
    oldAgeDays,
    setOldAgeDays,
  };
}
