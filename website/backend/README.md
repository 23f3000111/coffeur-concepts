# Coffeur leads: Google Sheets setup

The website forms (business enquiry, careers, contact and the chat assistant) send their data to a small
Google Apps Script web app. It stores every submission in a Google Sheet, saves CVs to a private Drive folder,
emails the right team and sends the visitor a confirmation with a reference number. It runs on Coffeur's own
Google account, so Coffeur keeps full control of the data and there is no monthly fee.

Until this is set up, the forms run in **preview mode**: they validate and show a reference number, and say
clearly that nothing was sent.

## One-time setup (about 15 minutes)

1. **Create the sheet.** In Coffeur's Google Drive, create a Google Sheet named `Coffeur website leads`.
   Copy its ID from the address bar (the long text between `/d/` and `/edit`).
2. **Create the CV folder.** Create a Drive folder named `Coffeur job applications (CVs)`. Share it only with
   HR. Copy its ID from the address bar (the text after `/folders/`).
3. **Create the script.** In the sheet, open **Extensions → Apps Script**. Delete the sample code and paste the
   contents of `apps-script/Code.gs`. Save.
4. **Add the settings.** In Apps Script, open **Project Settings → Script properties** and add:

   | Property | Value |
   |---|---|
   | `SHEET_ID` | the sheet ID from step 1 |
   | `CV_FOLDER_ID` | the folder ID from step 2 |
   | `BUSINESS_EMAIL` | who receives licensing, investor, trade enquiries and chat leads |
   | `HR_EMAIL` | who receives job applications |
   | `GENERAL_EMAIL` | who receives contact-form messages |

5. **Deploy.** Click **Deploy → New deployment → Web app**. Set *Execute as*: **Me**, and *Who has access*:
   **Anyone**. Authorise the requested permissions (Sheets, Drive, Mail). Copy the **Web app URL**
   (it ends in `/exec`).
6. **Connect the website.** Open `website/src/content/site.js`, paste the URL into `formEndpoint`, then rebuild
   and redeploy the site (`npm run build`).

## Test before launch (brief 09)

Submit each form once on a phone and once on a desktop, then check:

- a new row appears in the right tab (`Business enquiries`, `Job applications`, `Messages`, `Chat leads`);
- the team inbox receives the notification;
- the visitor receives the confirmation email with the same reference number;
- for careers, the CV appears in the private folder and the sheet links to it.

## Notes

- **Costs:** free within Google's daily quotas (about 100 emails a day on a free account, 1,500 on
  Google Workspace). Higher volumes would need a mail service such as Brevo; ask before switching.
- **Security:** the script re-checks every submission, blocks spreadsheet formulas in form text, limits
  repeated submissions from the same contact (5 an hour), and keeps CVs in a private folder.
- **Updating the script:** after editing `Code.gs`, use **Deploy → Manage deployments → Edit → New version**,
  so the web app URL stays the same.
- **Marketing consent (brief 14):** the `marketing` column records who ticked "Send me Coffeur news and
  promotions". Only contact people who ticked it. Marketplace (Shopee / TikTok Shop) clicks do not give
  Coffeur buyer details or consent.
