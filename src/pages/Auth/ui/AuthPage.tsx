import { useTranslation } from "react-i18next";

import AuthForm from "./AuthForm";

import { useDocumentTitle } from "@/shared/lib/useDocumentTitle";

export default function AuthPage() {
  const { t } = useTranslation();

  useDocumentTitle(t("auth.login"));

  return <AuthForm />;
}
