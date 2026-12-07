# Order backend: Google Apps Script (free)

Orders from `/order` go to a small script that runs inside **your** Google account (we.softmond@gmail.com).
It saves each order to a Google Sheet, puts the payment screenshot in Google Drive, and sends the emails.
No server, no monthly cost, and no password is stored anywhere.

## One-time setup (about 10 minutes)

1. Sign in to Google as **we.softmond@gmail.com**.
2. Create a new Google Sheet named **Softmond Orders**.
3. In the sheet, open **Extensions → Apps Script**.
4. Delete the sample code, paste everything from `Code.gs` (this folder), and click **Save**.
5. Click **Deploy → New deployment**, then:
   - for **Type**, pick **Web app** (gear icon)
   - set **Execute as** to *Me (we.softmond@gmail.com)*
   - set **Who has access** to *Anyone*
   - click **Deploy**, then **Authorize access** and allow it (Google shows an "unverified app" screen for your own script: **Advanced → Go to …**)
6. Copy the **Web app URL**. It ends in `/exec`.
7. In the website project, create a file `.env.local` containing:
   ```
   NEXT_PUBLIC_ORDER_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
   ```
   When hosting on Cloudflare Pages, add the same variable in the project's settings.
8. Rebuild the site. The order form now sends real orders. Without the URL it stays in **local test mode**, which downloads the order as a file and shows the emails on screen.

## Daily use

When a new order arrives you get an email, a new row appears in the sheet (**Payment pending**), and the screenshot is saved in Drive under *Softmond Orders/<order id>*. Then:

1. Check the screenshot against your UPI app's payments. A row marked **DUPLICATE payment** reused a screenshot from an earlier order — ask that customer for a new payment.
2. Click the order's row, then **Softmond → Confirm payment**. The customer is emailed and the row is marked **Paid**.
3. Make the invitation: add the couple to `src/data/couples.ts`, then build and deploy.
4. Click the row, then **Softmond → Mark delivered**. Paste the link, and the customer gets it by email (row marked **Delivered**).

The **Softmond** menu appears after reloading the sheet once.

## Limits (free Gmail)

- About **100 emails a day**, which is about 45 orders a day (2 emails each, plus confirmations).
- Screenshots up to 6 MB; the form shrinks them to about 200 KB before sending.
- One order per WhatsApp number every 2 minutes, to stop double taps and simple spam.
- If your sheet was made with an older version of this script, add a last column named **Screenshot fingerprint** (used to catch reused screenshots).

## Updating the script

After editing `Code.gs`, choose **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The URL stays the same.
