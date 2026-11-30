import React from "react";
import { Navigate, useLocation } from "react-router-dom";

import {
  getRouteAuth,
  getRouteLessons,
  getRouteMain,
} from "@/shared/const/router";
import { getUserRole, UserRole } from "@/shared/lib/session";
import useUser from "@/shared/services/user/useUser";
import { PageLoader } from "@/widgets/PageLoader";

export const getHomeRoute = (role: UserRole | null) =>
  role === "student" ? getRouteLessons() : getRouteMain();

const RequireAuth: React.FC<{
  children: React.ReactElement;
  allowedRoles?: UserRole[];
}> = ({ children, allowedRoles }) => {
  const { data, isLoading, isError } = useUser();
  const location = useLocation();

  if (isLoading) return <PageLoader />;

  if (isError || !data) {
    return (
      <Navigate
        replace
        state={{ from: location.pathname }}
        to={getRouteAuth()}
      />
    );
  }

  // Role comes from the loaded profile, not from localStorage: a stale or
  // missing "user_role" key used to bounce staff between /dashboard and
  // /lessons in an endless redirect loop.
  const role = getUserRole(data);

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate replace to={getHomeRoute(role)} />;
  }

  return children;
};

export default RequireAuth;
