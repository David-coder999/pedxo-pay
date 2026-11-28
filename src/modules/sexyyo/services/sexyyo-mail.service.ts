import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class SexyyoMailService {
  private readonly logger = new Logger(SexyyoMailService.name);

  async sendOtpEmail(toEmail: string, otpCode: string): Promise<boolean> {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      this.logger.warn(
        `RESEND_API_KEY is not set. Cannot send real email to ${toEmail}. Code generated: ${otpCode}`
      );
      return false;
    }

    const fromAddress =
      process.env.RESEND_FROM || "Pedxo Pay <onboarding@resend.dev>";

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject: `${otpCode} is your Pedxo Pay verification code`,
          html: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <style>
                  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f9fafb; margin: 0; padding: 40px 20px; }
                  .container { max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; border: 1px solid #e5e7eb; padding: 40px 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }
                  .logo { font-size: 24px; font-weight: 800; color: #080C09; margin-bottom: 24px; }
                  .logo span { color: #10b981; }
                  h1 { font-size: 20px; font-weight: 700; color: #111827; margin: 0 0 12px 0; }
                  p { font-size: 14px; line-height: 22px; color: #4b5563; margin: 0 0 24px 0; }
                  .code-box { background-color: #f0fdf4; border: 1.5px solid #86efac; border-radius: 14px; padding: 20px; text-align: center; margin: 28px 0; }
                  .code { font-family: monospace; font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #15803d; }
                  .footer { font-size: 12px; color: #9ca3af; text-align: center; margin-top: 32px; border-top: 1px solid #f3f4f6; padding-top: 20px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="logo">Pedxo<span>Pay</span></div>
                  <h1>Verify your email address</h1>
                  <p>Thank you for signing up with Pedxo Pay. Please use the 6-digit verification code below to confirm your email:</p>
                  <div class="code-box">
                    <div class="code">${otpCode}</div>
                  </div>
                  <p style="font-size: 13px; color: #6b7280;">This code is valid for 10 minutes. If you did not create a Pedxo Pay account, you can safely ignore this email.</p>
                  <div class="footer">
                    &copy; ${new Date().getFullYear()} Pedxo Pay. All rights reserved.
                  </div>
                </div>
              </body>
            </html>
          `,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        this.logger.error(
          `Resend API error (${response.status}): ${JSON.stringify(data)}`
        );
        return false;
      }

      this.logger.log(`Resend email successfully sent to ${toEmail}. ID: ${data.id}`);
      return true;
    } catch (err: any) {
      this.logger.error(`Failed to send email via Resend: ${err.message}`);
      return false;
    }
  }
}
