<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

> [!IMPORTANT]
> Chat attachments are converted in the browser: documents and PDFs become
> extracted text passed to the model as `fileContexts`, images as inline file
> parts. Keep the PDF parser behind a dynamic import so it never reaches the
> server build, and map every upstream AI failure to a sentence the user can
> act on instead of a generic error.

- Screen commentary uses explicitly consented browser capture and the existing image-chat transport; strip screen images before persisting history and release capture on stop, failure, or unmount to protect privacy.
- Prebundle Radix dialog and slot alongside the template's React dependencies so lazy-route discovery does not mix React instances in an open preview.

- Account-only chat lives under the client-gated authenticated layout; streaming chat and voice verify bearer tokens independently so direct API calls cannot bypass sign-in.
- Enforce the weekly allowance atomically in the database with a fixed limit and UTC Monday buckets; never accept a client-selected allowance.
- Keep browser chat history scoped to the authenticated user ID so shared devices do not expose another account’s conversation.
- User-facing display names live in owner-only profiles created by an auth signup trigger, separate from credentials and any roles.
