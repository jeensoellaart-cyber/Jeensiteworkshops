import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";
import { convexAuth } from "@convex-dev/auth/server";

const ResendOTPPasswordReset = {
  id: "resend-otp-password-reset",
  type: "email" as const,
  name: "ResendOTPPasswordReset",
  from: "Wachtwoord Reset <onboarding@resend.dev>",
  maxAge: 60 * 60, // 1 hour
  async sendVerificationRequest({
    identifier,
    token,
  }: {
    identifier: string;
    token: string;
    url: string;
  }) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.AUTH_RESEND_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Wachtwoord Reset <onboarding@resend.dev>",
        to: identifier,
        subject: "Reset je wachtwoord - Verificatiecode",
        html: `
          <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #FAF7F2; border-radius: 12px;">
            <h2 style="color: #8B3A3A; font-size: 24px; margin-bottom: 16px;">Wachtwoord resetten</h2>
            <div style="background: white; padding: 24px; border-radius: 8px; border: 1px solid #E2D9CC;">
              <p style="color: #2D1F1F; line-height: 1.6;">Je hebt een verzoek ingediend om je wachtwoord te resetten. Gebruik de volgende verificatiecode:</p>
              <p style="font-size: 32px; font-weight: bold; color: #8B3A3A; text-align: center; letter-spacing: 4px; margin: 24px 0;">${token}</p>
              <p style="color: #7A6565; font-size: 14px;">Deze code is 1 uur geldig. Als je dit niet hebt aangevraagd, kun je dit bericht negeren.</p>
            </div>
          </div>
        `,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("Failed to send password reset email:", text);
      throw new Error("Could not send password reset email");
    }
  },
};

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [
    Password({ reset: ResendOTPPasswordReset }),
    Google,
  ],
});
