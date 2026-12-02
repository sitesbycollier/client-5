# Ownership and launch handoff

The CMS can provide independent day-to-day editing. Account ownership and the business domain must also be settled before Garrett steps away entirely.

## Editing access

1. In Pages CMS, open the `sitesbycollier/client-5` project and choose **Collaborators > Invite collaborator**.
2. Use Linda's confirmed sign-in email. She must sign in with the email that receives the invitation. Do not assume that the public contact email is her preferred account email.
3. Have Linda change a photo description, save it, confirm a successful publish, and verify the changed website herself.
4. Have her practice replacing a slideshow image, changing one package, hiding a card, and adding a complete service page. Restore test entries before launch.

Invited Pages CMS collaborators do not need their own GitHub account for routine editing. Source: https://pagescms.org/docs/guides/collaborators/

## Repository and hosting ownership

At preparation time, the repository is owned by the `sitesbycollier` organization. An email invitation gives Linda editing access, not ownership of that organization or its hosting.

For a complete ownership handoff:

1. Linda or her designated family member creates or chooses a GitHub account/organization and confirms its exact username.
2. Agree who will own that account and handle account recovery, billing if any, and notifications.
3. Transfer the repository through GitHub Settings > General > Transfer ownership, with the recipient accepting if required. Do not transfer to an unconfirmed username.
4. Install/authorize Pages CMS for the transferred repository and update the editor bookmark and collaborator access. Verify access after the move rather than assuming invitations transfer.
5. Re-enable or verify GitHub Pages and Actions in the new owner account, check its Pages environment, and confirm a content edit publishes successfully.
6. Update this guide's repository and preview URLs. The workflow derives its base path from the Pages settings, but the new account's Pages URL must be tested.

If ownership stays with `sitesbycollier`, Linda can edit independently but Garrett still owns the underlying repository. Do not describe that arrangement as a complete ownership transfer.

## Domain cutover from Wix

The new publishing workflow updates GitHub Pages, not the separate uploaded Wix website.

1. Review the replacement website with Linda, including mobile navigation, slideshow, pricing, individual service pages, gallery images, email link, phone link, and order portal.
2. Record the current domain DNS settings and identify who provides business email. Preserve all email-related MX and TXT records.
3. Configure and verify the custom domain in the final owner's GitHub Pages settings before pointing the website's DNS at Pages. Follow GitHub's current custom-domain instructions; use the exact DNS targets shown for that account.
4. Check the domain's HTTPS certificate, home page, direct service-page links, and a fresh CMS edit. Keep the previous Wix site available during verification.
5. Confirm domain registration and email subscriptions remain paid and managed by Linda. Domain registration can remain at Wix; it does not require Wix website hosting.
6. Only then cancel unused Wix website hosting, after confirming which subscriptions are still needed. This setup does not cancel or transfer any subscription or domain.

GitHub instructions: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

## Scope and ongoing responsibility

The site is static and requires no custom server or secret deployment token. The workflow uses GitHub's short-lived built-in permissions. Linda can edit site content through Pages CMS and manage orders in the existing order portal.

Hosting, CMS, GitHub, and booking accounts still need a named owner and working recovery access. Major redesigns, new integrations, dependency updates, and CRM automation may require technical help. Do not promise that configuration eliminates every future maintenance task.

The production domain, Linda's invitation, account transfer, and real end-to-end booking/email delivery must be verified separately; repository code alone does not prove those steps are complete.
