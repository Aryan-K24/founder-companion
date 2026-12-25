const BLOCKED_DISPOSABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "fakeinbox.com",
  "trashmail.com",
]);

const TYPO_SUGGESTIONS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
};

export const MIN_PASSWORD_LENGTH = 8;

export function validateAuthEmail(rawEmail: string): string | null {
  const email = rawEmail.trim().toLowerCase();

  if (!email) {
    return "Please enter your email address.";
  }

  if (/\s/.test(email)) {
    return "Email address cannot contain spaces.";
  }

  const parts = email.split("@");
  if (parts.length !== 2) {
    return "Please enter a valid email address (e.g. name@gmail.com).";
  }

  const [local, domain] = parts;
  if (
    email.length > 254 ||
    local.length > 64 ||
    domain.split(".").some((label) => label.length > 63)
  )
    return "This email address is too long.";

  if (
    !local ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    return "Please enter a valid email address before the '@' symbol.";
  }

  if (!/^[a-z0-9._%+-]+$/.test(local)) {
    return "Email address contains unsupported characters.";
  }

  // Reject malformed domains like "@.com", "@gmail", "@gmail..com", "@-gmail.com"
  if (
    !domain ||
    domain.startsWith(".") ||
    domain.endsWith(".") ||
    domain.includes("..")
  ) {
    return "Please enter a proper email domain (e.g. gmail.com, outlook.com, hotmail.com, or yahoo.com).";
  }

  const domainLabels = domain.split(".");
  if (domainLabels.length < 2) {
    return "Please enter a full email domain (e.g. gmail.com or outlook.com).";
  }

  for (const label of domainLabels) {
    if (
      !/^[a-z0-9-]+$/.test(label) ||
      label.startsWith("-") ||
      label.endsWith("-")
    ) {
      return "Please enter a proper email domain (e.g. gmail.com, outlook.com, hotmail.com, or yahoo.com).";
    }
  }

  const rootLabel = domainLabels[0];
  const tld = domainLabels[domainLabels.length - 1];

  if (rootLabel.length < 2 || !/^[a-z]{2,}$/.test(tld)) {
    return "Please enter a valid email domain (e.g. gmail.com, outlook.com, hotmail.com, or yahoo.com).";
  }

  if (TYPO_SUGGESTIONS[domain]) {
    return `Did you mean @${TYPO_SUGGESTIONS[domain]}? Please check your email domain.`;
  }

  if (BLOCKED_DISPOSABLE_DOMAINS.has(domain)) {
    return "Please use a real personal or work email (e.g. gmail.com, outlook.com, hotmail.com, or yahoo.com).";
  }

  return null;
}

export function validateAuthPassword(password: string): string | null {
  if (!password) {
    return "Please enter your password.";
  }
  if (Array.from(password).length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }
  return null;
}
