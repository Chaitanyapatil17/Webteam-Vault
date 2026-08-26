import { VaultItem } from '../../../types';
import { evaluatePasswordStrength, PasswordStrengthResult } from '../../../lib/passwordStrength';
import { DecryptedSecrets } from '../../../types';

export interface HealthItemReport {
  item: VaultItem;
  password?: string;
  strength: PasswordStrengthResult;
  isWeak: boolean;
  isVeryWeak: boolean;
  isReused: boolean;
  reusedCount: number;
  isOld: boolean;
  ageInDays: number;
  isHealthy: boolean;
  containsUsername: boolean;
  isDictionary: boolean;
  isRecycled: boolean;
}

export interface ReusedPasswordCluster {
  passwordMasked: string;
  count: number;
  items: VaultItem[];
}

export interface HealthSummary {
  overallScore: number;
  totalLoginItems: number;
  weakCount: number;
  veryWeakCount: number;
  reusedCount: number;
  oldCount: number;
  strongCount: number;
  healthyCount: number;
  containsUsernameCount: number;
  dictionaryCount: number;
  recycledCount: number;
  scoreStatus: 'Critical' | 'Warning' | 'Good' | 'Excellent';
  scoreColor: string;
}

export const DEFAULT_OLD_PASSWORD_DAYS = 90;

const COMMON_DICTIONARY_WORDS = [
  'password',
  '123456',
  '12345678',
  'admin',
  'qwerty',
  'welcome',
  'letmein',
  'secret',
  'default',
  'login',
  'pass',
  'master',
];

export function evaluateVaultHealth(
  items: VaultItem[],
  decryptedMap: Map<string, DecryptedSecrets>,
  oldAgeDays = DEFAULT_OLD_PASSWORD_DAYS
): {
  summary: HealthSummary;
  reports: HealthItemReport[];
  reusedClusters: ReusedPasswordCluster[];
} {
  const loginItems = items.filter((i) => i.type === 'LOGIN');

  if (loginItems.length === 0) {
    return {
      summary: {
        overallScore: 100,
        totalLoginItems: 0,
        weakCount: 0,
        veryWeakCount: 0,
        reusedCount: 0,
        oldCount: 0,
        strongCount: 0,
        healthyCount: 0,
        containsUsernameCount: 0,
        dictionaryCount: 0,
        recycledCount: 0,
        scoreStatus: 'Excellent',
        scoreColor: 'text-emerald-600',
      },
      reports: [],
      reusedClusters: [],
    };
  }

  // 1. Group passwords to detect reused passwords
  const passwordToItemsMap = new Map<string, VaultItem[]>();

  for (const item of loginItems) {
    const secrets = decryptedMap.get(item.id);
    const pwd = secrets?.password || '';
    if (pwd) {
      const group = passwordToItemsMap.get(pwd) || [];
      group.push(item);
      passwordToItemsMap.set(pwd, group);
    }
  }

  // Extract reused clusters (passwords shared by >= 2 items)
  const reusedClusters: ReusedPasswordCluster[] = [];
  for (const [pwd, clusterItems] of passwordToItemsMap.entries()) {
    if (clusterItems.length >= 2) {
      reusedClusters.push({
        passwordMasked: pwd.length > 3 ? `${pwd.slice(0, 2)}••••${pwd.slice(-1)}` : '••••••••',
        count: clusterItems.length,
        items: clusterItems,
      });
    }
  }

  const now = Date.now();
  const MS_PER_DAY = 1000 * 60 * 60 * 24;

  let weakCount = 0;
  let veryWeakCount = 0;
  let reusedCount = 0;
  let oldCount = 0;
  let strongCount = 0;
  let healthyCount = 0;
  let containsUsernameCount = 0;
  let dictionaryCount = 0;
  let recycledCount = 0;

  // 2. Build detailed reports for each item
  const reports: HealthItemReport[] = loginItems.map((item) => {
    const secrets = decryptedMap.get(item.id);
    const pwd = secrets?.password || '';
    const strength = evaluatePasswordStrength(pwd);

    const isVeryWeak = pwd.length > 0 && strength.score <= 1;
    const isWeak = pwd.length > 0 && strength.score <= 2;

    const sharedItems = pwd ? passwordToItemsMap.get(pwd) || [] : [];
    const isReused = sharedItems.length >= 2;
    const reusedItemsCount = sharedItems.length;

    const updatedAtTime = new Date(item.updatedAt).getTime();
    const ageInDays = Math.floor((now - updatedAtTime) / MS_PER_DAY);
    const isOld = ageInDays >= oldAgeDays;

    const pwdLower = pwd.toLowerCase();
    const userLower = (item.username || '').trim().toLowerCase();
    const containsUsername = userLower.length >= 3 && pwdLower.includes(userLower);

    const isDictionary =
      COMMON_DICTIONARY_WORDS.some((w) => pwdLower.includes(w)) ||
      strength.feedback.some((f) => f.toLowerCase().includes('dictionary'));

    const isRecycled = isReused;

    const isHealthy = !isWeak && !isReused && !isOld && strength.score >= 3 && !containsUsername;

    if (strength.score === 0) veryWeakCount++;
    if (isWeak) weakCount++;
    if (isReused) reusedCount++;
    if (isOld) oldCount++;
    if (strength.score >= 3) strongCount++;
    if (isHealthy) healthyCount++;
    if (containsUsername) containsUsernameCount++;
    if (isDictionary) dictionaryCount++;
    if (isRecycled) recycledCount++;

    return {
      item,
      password: pwd,
      strength,
      isWeak,
      isVeryWeak,
      isReused,
      reusedCount: reusedItemsCount,
      isOld,
      ageInDays,
      isHealthy,
      containsUsername,
      isDictionary,
      isRecycled,
    };
  });

  // 3. Compute Overall Security Score (0 to 100)
  let score = 100;

  for (const report of reports) {
    if (report.strength.score === 0) {
      score -= 25;
    } else if (report.strength.score === 1) {
      score -= 15;
    } else if (report.strength.score === 2) {
      score -= 8;
    }

    if (report.isOld) {
      score -= 5;
    }

    if (report.containsUsername) {
      score -= 10;
    }
  }

  // Deduct for duplicates
  for (const cluster of reusedClusters) {
    score -= (cluster.count - 1) * 20;
  }

  const finalScore = Math.max(0, Math.min(100, score));

  let scoreStatus: HealthSummary['scoreStatus'] = 'Excellent';
  let scoreColor = 'text-emerald-600';

  if (finalScore < 40) {
    scoreStatus = 'Critical';
    scoreColor = 'text-rose-600';
  } else if (finalScore < 70) {
    scoreStatus = 'Warning';
    scoreColor = 'text-amber-600';
  } else if (finalScore < 90) {
    scoreStatus = 'Good';
    scoreColor = 'text-blue-600';
  }

  return {
    summary: {
      overallScore: finalScore,
      totalLoginItems: loginItems.length,
      weakCount,
      veryWeakCount,
      reusedCount,
      oldCount,
      strongCount,
      healthyCount,
      containsUsernameCount,
      dictionaryCount,
      recycledCount,
      scoreStatus,
      scoreColor,
    },
    reports,
    reusedClusters,
  };
}
