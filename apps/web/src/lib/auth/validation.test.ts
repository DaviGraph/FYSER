import { describe, expect, it } from 'vitest';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  sanitizeRedirectPath,
  signInSchema,
  signUpSchema,
} from './validation';

describe('auth validation', () => {
  it('accepts valid sign-in input', () => {
    const res = signInSchema.safeParse({
      email: 'ada@example.com',
      password: 'password123',
      next: '/shop',
    });
    expect(res.success).toBe(true);
  });

  it('rejects mismatched passwords on sign-up', () => {
    const res = signUpSchema.safeParse({
      fullName: 'Adaeze Okafor',
      email: 'ada@example.com',
      password: 'password123',
      confirmPassword: 'different123',
    });
    expect(res.success).toBe(false);
  });

  it('validates forgot-password email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'bad-email' }).success).toBe(false);
    expect(forgotPasswordSchema.safeParse({ email: 'ada@example.com' }).success).toBe(true);
  });

  it('validates reset-password matching passwords', () => {
    expect(
      resetPasswordSchema.safeParse({
        password: 'newpassword123',
        confirmPassword: 'newpassword123',
      }).success,
    ).toBe(true);
  });

  it('sanitizes redirect paths to prevent open redirects', () => {
    expect(sanitizeRedirectPath('/shop')).toBe('/shop');
    expect(sanitizeRedirectPath('/sell/new?draft=1')).toBe('/sell/new?draft=1');
    expect(sanitizeRedirectPath('https://evil.example')).toBe('/');
    expect(sanitizeRedirectPath('//evil.example')).toBe('/');
    expect(sanitizeRedirectPath('/\\evil.example')).toBe('/');
    expect(sanitizeRedirectPath(undefined)).toBe('/');
  });
});
