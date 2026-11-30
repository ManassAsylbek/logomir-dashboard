import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { routeConfig } from "../config/routeConfig";

import RequireAuth, { getHomeRoute } from "./RequireAuth";

import {
  getRouteAuth,
  getRouteLanding,
  getRouteLessons,
} from "@/shared/const/router";
import { getAccessToken } from "@/shared/api/axios";
import { getUserRole } from "@/shared/lib/session";
import useUser from "@/shared/services/user/useUser";
import { ErrorPage } from "@/widgets/ErrorPage";
import { DefaultLayout } from "@/shared/layouts";
import { PageLoader } from "@/widgets/PageLoader";

/** Unknown URL: inside the admin layout for staff, full screen otherwise. */
const NotFoundRoute = () => {
  const { data, isLoading } = useUser();

  if (getAccessToken() && isLoading) return <PageLoader />;
  if (data && getUserRole(data) === "therapist") {
    return (
      <DefaultLayout>
        <ErrorPage embedded variant="notFound" />
      </DefaultLayout>
    );
  }

  return <ErrorPage variant="notFound" />;
};

/** /auth for someone who is already signed in → send them to their home. */
const RedirectIfAuthed = ({ children }: { children: React.ReactElement }) => {
  const { data, isLoading } = useUser();

  if (getAccessToken() && isLoading) return <PageLoader />;
  if (data) return <Navigate replace to={getHomeRoute(getUserRole(data))} />;

  return children;
};

const AppRouter: React.FC = () => {
  return (
    <Routes>
      {Object.values(routeConfig).map(({ element, path }) => {
        const page = element as React.ReactElement;
        let wrapped: React.ReactElement;

        if (path === getRouteLanding()) {
          wrapped = page;
        } else if (path === getRouteAuth()) {
          wrapped = <RedirectIfAuthed>{page}</RedirectIfAuthed>;
        } else if (path === getRouteLessons()) {
          // The student cabinet — the only page for child accounts.
          wrapped = (
            <RequireAuth allowedRoles={["student"]}>{page}</RequireAuth>
          );
        } else {
          // Everything else is the staff admin panel.
          wrapped = (
            <RequireAuth allowedRoles={["therapist"]}>{page}</RequireAuth>
          );
        }

        return <Route key={path} element={wrapped} path={path} />;
      })}
      <Route element={<NotFoundRoute />} path="*" />
    </Routes>
  );
};

export default AppRouter;
