import { toast } from "sonner";

export function notifySuccess(message: string) {
  toast.success(message, {
    duration: 3000,
    position: "top-right",
  });
}

export function notifyError(message: string) {
  toast.error(message, {
    duration: 4000,
    position: "top-right",
  });
}
