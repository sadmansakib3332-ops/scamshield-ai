import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group toast spector-toast",
          description: "spector-toast-description",
          actionButton: "spector-toast-action",
          cancelButton: "spector-toast-cancel",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
