NEXTLENGTH WEBSITE

Static multi-page site plus one serverless function (api/contact.js) that emails contact-form enquiries.
Secrets live only in environment variables, never in the page code.

1) GMAIL APP PASSWORD (one time)
   - In the Google account for nextlength.contact@gmail.com, turn on 2-Step Verification.
   - Google Account > Security > App passwords > create one named "NextLength site". Copy the 16 characters.

2) DEPLOY ON VERCEL
   - Import this folder (GitHub repo or drag and drop). No build command is needed.
   - Project > Settings > Environment Variables, add for Production:
       GMAIL_USER          = nextlength.contact@gmail.com
       GMAIL_APP_PASSWORD  = (the 16-character app password)
       CONTACT_TO          = nextlength.contact@gmail.com
   - Redeploy so the variables take effect. Connect nextlength.com under Settings > Domains.

3) TEST LOCALLY (optional)
   - Copy .env.example to .env and fill it in. Run: npm i -g vercel, then: vercel dev
   - .env is already listed in .gitignore. Do not upload it anywhere.

4) AFTER LAUNCH
   - Send yourself a test enquiry. Submit sitemap.xml in Google Search Console.
