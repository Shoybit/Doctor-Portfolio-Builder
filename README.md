# Doctor Portfolio Builder

A clinical-editorial portfolio builder for doctors, built with Next.js 16 (App Router), TypeScript strict mode, Tailwind CSS v4, shadcn/ui, Mongoose/MongoDB Atlas, Zod, `@dnd-kit`, Zustand + `zundo`, Better Auth and Cloudinary.

## Local setup

1. `npm install`
2. `cp .env.example .env.local` and fill in MongoDB Atlas, Better Auth, Google OAuth and Cloudinary values.
   Never commit `.env.local`.
3. `npm run dev`

## Design & safety principles

- **Shared section visuals:** `src/components/sections/` is used verbatim by the editor canvas, private preview and public `/p/[slug]` page.
- **Draft vs published:** `Site.draft` and `Site.published` are separate documents fields. Publishing validates `draft` with Zod, copies it to `published`, and calls `revalidatePath('/p/' + slug)`.
- **Ownership:** every read/patch/publish checks the Better Auth session and `ownerId`.
- **Link & text safety:** only `https:`, `tel:` and `mailto:` links are accepted; text is sanitized and React-escaped.
- **Accessibility:** keyboard-accessible drag handles, `aria-live` toasts, tabular numerals for hours/fees/BMDC numbers, no horizontal overflow at 375px.

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm run start`
