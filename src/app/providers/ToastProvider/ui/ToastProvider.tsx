import { FC, PropsWithChildren } from "react";
import { Toaster } from "react-hot-toast";

/**
 * Toasts in the admin style: dark pill, brand-green success icon, centred at
 * the top (top-right used to cover the mobile header and the close buttons).
 */
const ToastProvider: FC<PropsWithChildren> = ({ children }) => {
  return (
    <>
      <Toaster
        containerStyle={{ top: 16 }}
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 3500,
          style: {
            background: "#1c1d1f",
            color: "#fff",
            borderRadius: "14px",
            fontSize: "14px",
            padding: "10px 14px",
            maxWidth: "min(92vw, 420px)",
            boxShadow: "0 12px 32px -8px rgba(16, 24, 40, 0.35)",
          },
          success: { iconTheme: { primary: "#22bb79", secondary: "#fff" } },
          error: {
            duration: 5000,
            iconTheme: { primary: "#f43f5e", secondary: "#fff" },
          },
        }}
      />
      {children}
    </>
  );
};

export default ToastProvider;
