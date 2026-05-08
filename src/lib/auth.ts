const AUTH_STORAGE_KEY = "dummy-authenticated";

export const isAuthed = () => {
  if (typeof window === "undefined") {
    return false;
  }
  return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
};

export const setAuthed = (value: boolean) => {
  if (typeof window === "undefined") {
    return;
  }

  if (value) {
    localStorage.setItem(AUTH_STORAGE_KEY, "true");
  } else {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
};

export const clearAuthed = () => setAuthed(false);
