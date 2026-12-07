import { OperationsConsole } from "@/components/OperationsConsole";
import { ToastProvider } from "@/components/Toast";

export default function Home() {
  return (
    <ToastProvider>
      <OperationsConsole />
    </ToastProvider>
  );
}
