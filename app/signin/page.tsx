import { redirect } from "next/navigation";

// Redirect old signin route to dashboard (which handles its own auth)
export default function SignInPage() {
  redirect("/dashboard");
}
