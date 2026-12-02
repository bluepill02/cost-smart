export function getReceiptStoreConfig() {
  const env = process.env;
  const bindings = [
    [env.STORAGE_REST_API_URL, env.STORAGE_REST_API_TOKEN],
    [env.STORAGE_KV_REST_API_URL, env.STORAGE_KV_REST_API_TOKEN],
    [env.KV_REST_API_URL, env.KV_REST_API_TOKEN],
  ];

  for (const [url, token] of bindings) {
    if (url && token) return { url, token };
  }

  return null;
}
