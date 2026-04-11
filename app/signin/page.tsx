import { Suspense } from "react";
import { SignInForm } from "./_components/SignInForm";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-muted-foreground">Laden...</span>
          </div>
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
