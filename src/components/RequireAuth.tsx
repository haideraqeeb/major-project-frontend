import { Navigate, useLocation } from "react-router-dom";
import { isAuthed } from "@/lib/auth";

type RequireAuthProps = {
  children: JSX.Element;
};

export function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation();

  if (isAuthed()) {
    return children;
  }

  return <Navigate to="/login" replace state={{ from: location }} />;
}
