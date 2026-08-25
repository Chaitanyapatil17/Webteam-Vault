export interface PasswordStrengthResult {
  score: number; // 0 to 4
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  color: string;
  barColor: string;
  feedback: string[];
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password || password.length === 0) {
    return {
      score: 0,
      label: 'Very Weak',
      color: 'text-slate-400',
      barColor: 'bg-slate-200',
      feedback: ['Enter a password to evaluate strength'],
    };
  }

  let score = 0;
  const feedback: string[] = [];

  // Length Evaluation
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  if (password.length < 8) {
    feedback.push('Use at least 8 characters');
  }

  // Character Diversity
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigits = /[0-9]/.test(password);
  const hasSymbols = /[^a-zA-Z0-9]/.test(password);

  const diversityCount = [hasLower, hasUpper, hasDigits, hasSymbols].filter(Boolean).length;

  if (diversityCount >= 3) score += 1;
  if (diversityCount === 4 && password.length >= 12) score += 1;

  if (!hasUpper) feedback.push('Add uppercase letters');
  if (!hasDigits) feedback.push('Add numbers');
  if (!hasSymbols) feedback.push('Add special symbols');

  // Repetition & Patterns Penalty
  if (/(.)\1{2,}/.test(password)) {
    score = Math.max(0, score - 1);
    feedback.push('Avoid repeating identical characters consecutively');
  }
  if (/^[a-zA-Z]+$/.test(password) || /^[0-9]+$/.test(password)) {
    score = Math.max(0, score - 1);
  }

  // Normalize final score 0 - 4
  const finalScore = Math.min(4, Math.max(0, score));

  const configs = [
    {
      label: 'Very Weak' as const,
      color: 'text-rose-600',
      barColor: 'bg-rose-500',
    },
    {
      label: 'Weak' as const,
      color: 'text-orange-600',
      barColor: 'bg-orange-500',
    },
    {
      label: 'Fair' as const,
      color: 'text-amber-600',
      barColor: 'bg-amber-500',
    },
    {
      label: 'Strong' as const,
      color: 'text-blue-600',
      barColor: 'bg-blue-500',
    },
    {
      label: 'Very Strong' as const,
      color: 'text-emerald-600',
      barColor: 'bg-emerald-500',
    },
  ];

  const config = configs[finalScore];

  return {
    score: finalScore,
    label: config.label,
    color: config.color,
    barColor: config.barColor,
    feedback: feedback.length > 0 ? feedback : ['Great, this is a strong password!'],
  };
}
