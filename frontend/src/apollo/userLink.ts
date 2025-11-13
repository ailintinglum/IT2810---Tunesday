import { setContext } from "@apollo/client/link/context";
import { USER_KEY } from "../utils/user";

export const userLink = setContext((_, { headers }) => {
  let userId: string | null = null;
  try {
    userId = localStorage.getItem(USER_KEY);
  } catch {
    // ignore
  }

  return {
    headers: {
      ...headers,
      ...(userId ? { "x-user-id": userId } : {}),
    },
  }; 
});

export default userLink;
