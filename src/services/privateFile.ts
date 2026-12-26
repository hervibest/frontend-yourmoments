export function privateFileKey(url: string): string {
  const key = new URL(url, 'http://localhost').searchParams.get('fileKey');
  if (!key) throw new Error('Original file reference is unavailable. Refresh the transaction and try again.');
  return key;
}
