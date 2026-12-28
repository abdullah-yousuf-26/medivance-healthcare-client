import type { Session, User } from "better-auth";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const client = createAuthClient({
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: { accountType: { type: ["patient", "operator"], required: false } },
    }),
  ],
});

type SessionResult = Omit<ReturnType<typeof client.useSession>, "data"> & {
  data: { session: Session; user: User } | null;
};

export const authClient = client as Omit<typeof client, "useSession"> & {
  useSession: () => SessionResult;
};