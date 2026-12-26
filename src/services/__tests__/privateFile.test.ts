import { describe, expect, it } from 'vitest';
import { privateFileKey } from '../privateFile';
describe('private file references', () => {
  it('extracts the server file key from existing CDN URLs without requesting that URL', () => {
    expect(privateFileKey('https://cdn.example/?fileKey=photo%2Foriginal%2Fa.jpg')).toBe('photo/original/a.jpg');
    expect(() => privateFileKey('https://unknown.example/image.jpg')).toThrow();
  });
});
