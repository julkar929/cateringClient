import { createAuthClient } from 'better-auth/client';
import { jwtClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({ baseURL: typeof window === 'undefined' ? 'http://localhost:3000' : window.location.origin, basePath: '/api/ba', plugins: [jwtClient()] });

export function GoogleButton() {
  return (
    <button type="button" onClick={() => void authClient.signIn.social({ provider: 'google', callbackURL: '/' })}
      className="mt-5 w-full rounded-md border border-[#E2E6E3] px-4 py-2.5 text-sm font-medium hover:bg-[#F6F7F5]">
      Continue with Google
    </button>
  );
}
