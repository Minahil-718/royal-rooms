# Royal Rooms — Step by Step Setup Guide
# (Apni pehli website — bilkul shuru se!)

Is guide ko **upar se neeche** follow karo. Har step complete karo, phir agla step.

---

## STEP 1: Supabase account banao (FREE)

1. Browser kholo → [https://supabase.com](https://supabase.com)
2. **Start your project** → Sign up (Google se bhi ho sakta hai)
3. **New Project** click karo
4. Project name: `royal-rooms`
5. Database password: koi strong password likho — **save kar lo!**
6. Region: apne qareeb wala choose karo
7. **Create new project** — 2 minute wait karo

---

## STEP 2: Database tables banao

1. Supabase dashboard mein left side → **SQL Editor**
2. **New query** click karo
3. Apne project folder mein file kholo: `supabase/schema.sql`
4. **Poori file copy** karo aur SQL Editor mein paste karo
5. **Run** button dabao (neeche right)
6. Success message aana chahiye ✅

---

## STEP 3: Email verification ON karo

1. Supabase → **Authentication** → **Providers** → **Email**
2. **Confirm email** = ON rakho ✅
3. **Authentication** → **URL Configuration**
4. **Site URL** mein likho: `http://localhost:3000`
5. **Redirect URLs** mein add karo:
   - `http://localhost:3000/auth/callback`
   - `https://YOUR-VERCEL-URL.vercel.app/auth/callback` (baad mein deploy ke baad)

---

## STEP 4: API keys copy karo

1. Supabase → **Project Settings** (gear icon) → **API**
2. Copy karo:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (ye secret hai — kisi ko mat do!)

---

## STEP 5: Project folder mein .env.local banao

1. Project folder: `C:\Users\Minahil\Projects\royal-rooms`
2. `.env.local.example` file ko copy karo
3. Naam badlo: `.env.local`
4. Andar apni keys paste karo:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...
```

---

## STEP 6: Website computer par chalao

Terminal/Cursor mein ye commands:

```bash
cd C:\Users\Minahil\Projects\royal-rooms
npm install
npm run dev
```

Browser mein kholo: **http://localhost:3000**

---

## STEP 7: Pehla account banao (Guest)

1. **Register** click karo
2. Apna naam, email, password likho
3. Password ke saamne **eye icon** se show/hide karo
4. **Register** dabao
5. Email check karo → **Verify** link click karo
6. Wapas site par **Login** karo

> Register ke baad auto-login NAHI hoga — pehle email verify karni hai. Ye safe hai!

---

## STEP 8: Khud ko ADMIN banao

Abhi tum "customer" (guest) ho. Admin banne ke liye:

1. Supabase → **Authentication** → **Users** — apna user ID copy karo (UUID)
2. **SQL Editor** mein ye run karo (apna ID lagao):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE id = 'YAHAN-APNA-USER-ID-PASTE-KARO';
```

3. Website se **Sign Out** karo, phir **Login** karo
4. Ab sidebar mein **Admin** section dikhega!

---

## STEP 9: Staff account banao (Admin se)

1. Login as Admin
2. Sidebar → **Users**
3. Form bharo: staff ka naam, email, password
4. Role = **Staff**
5. **Create Account**

Staff login kar sakta hai — rooms aur reservations manage karega.

---

## STEP 10: Real data enter karo

### Rooms add karo
- **Rooms** page → **Add Room**
- Room number, type, price likho → **Save**

### Guest booking
- Guest account se login → **Reservations** → **Book Room**
- Room, dates select karo → **Book Now**

### Admin bonus (staff ko)
- **Admin → Staff Bonus** → employee select → amount → **Give Bonus**

### Admin discount (customer ko)
- **Admin → Discounts** → customer select → % → **Apply Discount**
- Guest ki next booking par discount auto lag jayega

---

## STEP 11: Vercel par deploy (tum khud)

1. [https://vercel.com](https://vercel.com) par account banao
2. GitHub par project upload karo (ya Vercel se direct import)
3. Vercel → **New Project** → repo select
4. **Environment Variables** mein 3 keys add karo (`.env.local` wali)
5. **Deploy** dabao
6. Supabase URL Configuration mein apni Vercel URL add karo (Step 3 dekho)

---

## Security — kya protect hai?

| Cheez | Rule |
|-------|------|
| Guest register | Sirf **customer** role — Admin choose nahi kar sakta |
| Data | Har user sirf **apna** data dekhta hai |
| Admin | Sab users, bonus, discount manage kar sakta hai |
| Email | Bina verify ke login **nahi** hoga |
| Password | Hide/show button hai |

---

## Agar problem aaye

| Problem | Solution |
|---------|----------|
| Login nahi ho raha | Email verify ki? Spam folder check karo |
| "Invalid API key" | `.env.local` keys sahi hain? Server restart: `npm run dev` |
| Admin panel nahi dikh raha | Step 8 SQL run kiya? Logout/login kiya? |
| Create staff error | `SUPABASE_SERVICE_ROLE_KEY` `.env.local` mein hai? |
| Realtime nahi chal raha | Supabase → Database → Replication → `reservations` ON |

---

## Project structure (samajhne ke liye)

```
src/app/login/          → Login page
src/app/register/       → Register page
src/app/(app)/dashboard → Home after login
src/app/(app)/rooms/    → Rooms
src/app/(app)/reservations/ → Bookings (realtime!)
src/app/(app)/admin/    → Admin only pages
supabase/schema.sql     → Database (Supabase mein run karo)
```

**Mubarak ho!** Ye tumhari pehli real website hai. 🎉

Koi step atak jaye to mujhe batao — main help karunga.
