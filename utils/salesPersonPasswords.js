export function normalizeSalesPersonName(name) {
  return String(name || "")
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
}

export function getSalesPersonEnvKeyCandidates(name) {
  const normalizedName = normalizeSalesPersonName(name);
  const canonical = normalizedName
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, "_")
    .toUpperCase();

  if (!canonical) return [];

  const keys = [`${canonical}_PASSWORD`];

  if (canonical === "HARSH_BRAHMBHATT") {
    keys.push("HARSH_BRAMHBHATT_PASSWORD");
  }

  return keys;
}

export function getSalesPersonPassword(name) {
  for (const key of getSalesPersonEnvKeyCandidates(name)) {
    const password = process.env[key];
    if (password) return { password, key };
  }

  return { password: undefined, key: getSalesPersonEnvKeyCandidates(name)[0] };
}
