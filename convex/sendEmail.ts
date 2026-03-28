"use node";

import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { Resend } from "resend";

export const sendContactEmail = internalAction({
  args: {
    name: v.string(),
    email: v.string(),
    message: v.string(),
    service: v.optional(v.string()),
    ownerEmail: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    const resendApiKey = process.env.RESEND_API_KEY;
    // Prefer ownerEmail from dashboard settings, fall back to env var
    const contactEmail = args.ownerEmail || process.env.CONTACT_EMAIL;

    if (!resendApiKey) {
      console.error("Missing RESEND_API_KEY environment variable. Emails not sent.");
      return;
    }

    const resend = new Resend(resendApiKey);
    const fromAddress = "Website Contact <onboarding@resend.dev>";
    const serviceLine = args.service
      ? `<p style="margin: 0 0 8px;"><strong style="color: #5C4A4A;">Betreft aanbod:</strong> ${args.service}</p>`
      : "";

    // 1. Send notification to the site owner
    if (contactEmail) {
      try {
        await resend.emails.send({
          from: fromAddress,
          to: contactEmail,
          subject: `Nieuw bericht van ${args.name}${args.service ? ` over ${args.service}` : ""}`,
          html: `
            <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #FAF7F2; border-radius: 12px;">
              <h2 style="color: #8B3A3A; font-size: 24px; margin-bottom: 24px;">Nieuw contactbericht</h2>
              <div style="background: white; padding: 24px; border-radius: 8px; border: 1px solid #E2D9CC;">
                <p style="margin: 0 0 8px;"><strong style="color: #5C4A4A;">Naam:</strong> ${args.name}</p>
                <p style="margin: 0 0 16px;"><strong style="color: #5C4A4A;">Email:</strong> <a href="mailto:${args.email}" style="color: #8B3A3A;">${args.email}</a></p>
                ${serviceLine}
                <hr style="border: none; border-top: 1px solid #E2D9CC; margin: 16px 0;" />
                <p style="margin: 0 0 8px;"><strong style="color: #5C4A4A;">Bericht:</strong></p>
                <p style="white-space: pre-wrap; color: #2D1F1F; line-height: 1.6;">${args.message}</p>
              </div>
            </div>
          `,
        });
        console.log("Owner notification email sent to", contactEmail);
      } catch (error) {
        console.error("Failed to send owner email:", error);
      }
    }

    // 2. Send confirmation to the person who submitted the form
    try {
      await resend.emails.send({
        from: fromAddress,
        to: args.email,
        subject: "Bedankt voor je bericht!",
        html: `
          <div style="font-family: 'Helvetica Neue', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: #FAF7F2; border-radius: 12px;">
            <h2 style="color: #8B3A3A; font-size: 24px; margin-bottom: 16px;">Bedankt, ${args.name}!</h2>
            <div style="background: white; padding: 24px; border-radius: 8px; border: 1px solid #E2D9CC;">
              <p style="color: #2D1F1F; line-height: 1.6;">We hebben je bericht ontvangen en nemen zo snel mogelijk contact met je op.</p>
              <hr style="border: none; border-top: 1px solid #E2D9CC; margin: 16px 0;" />
              <p style="color: #7A6565; font-size: 14px; margin: 0;">Je bericht:</p>
              <p style="white-space: pre-wrap; color: #5C4A4A; line-height: 1.6; font-style: italic;">${args.message}</p>
            </div>
            <p style="color: #C5A55A; font-size: 13px; text-align: center; margin-top: 24px;">Creatieve Naschoolse Activiteiten</p>
          </div>
        `,
      });
      console.log("Confirmation email sent to", args.email);
    } catch (error) {
      console.error("Failed to send confirmation email:", error);
    }
  },
});
