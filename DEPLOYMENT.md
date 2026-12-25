# Private deployment

No hosting or external transfer has been performed. Deploy only with Gabriel’s approval.

1. Create a dedicated Supabase project and run supabase/migrations/001_album.sql in the SQL editor. Disable public signups. Create two authenticated users through the dashboard. Give each user their own password privately.
2. Replace the two UUID placeholders with the actual auth user IDs and execute the statement in the SQL editor.

```sql
insert into public.members (id, role) values
 ('<Gabriel UUID>', 'gabriel'),
 ('<Paula UUID>', 'paula');
```

3. Deploy a clean checkout to a private Next.js Node host. Use npm ci, npm run build and npm start. Use the stable HTTPS root as SITE_URL. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in the host environment. Never set LOCAL_PREVIEW_KEY there. Never include .private, local secrets, test output, screenshots, archives or generated drafts. Disable shared caching for all dynamic pages and media. Use HTTPS and configure Supabase rate limits.
4. Sign in at /admin as Gabriel. Either fill in the fields or export the laptop album ZIP and import it in the private admin, then save. Importing transfers the referenced images to the private bucket. Both members may read bucket objects. Only upload material intended for both. The signed upload limit is 50 MiB or your project limit if lower. Browser media requests go through an authenticated route with range support.
5. Verify an anonymous browser receives only the cover and login, and cannot access a known photo path. Confirm Paula cannot edit the story, access Gabriel’s wish or edit his contributions. Test the reverse for private wishes and personal adventures. Check the shared completion action. Review all photo choices and draft messages before sharing.

Consult the official [Supabase server-side authentication guide](https://supabase.com/docs/guides/auth/server-side/nextjs), [Storage access controls](https://supabase.com/docs/guides/storage/security/access-control) and [Row Level Security guide](https://supabase.com/docs/guides/database/postgres/row-level-security).
