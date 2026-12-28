/** The preview script adds the real cookie to each request. */
export const authClient = {
  getCookie: () => '',
  getSession: () => Promise.resolve({ data: {}, error: null }),
  signOut: () => Promise.resolve(),
};
