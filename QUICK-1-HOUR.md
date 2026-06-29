# ⚡ 1 GHANTA — FAST CHECKLIST (Group Project)

Sab se pehle ye karo. Har box tick karo jab ho jaye.

---

## ⏱ Minute 0–10: Supabase

- [ ] [supabase.com](https://supabase.com) → Login → **New Project** (`royal-rooms`)
- [ ] Wait 2 min project ready hone tak
- [ ] **SQL Editor** → `supabase/schema.sql` poori copy paste → **RUN**
- [ ] **Authentication → Providers → Email** → Confirm email **ON**
- [ ] **Authentication → URL Configuration**:
  - Site URL: `http://localhost:3000`
  - Redirect URLs: `http://localhost:3000/auth/callback`

---

## ⏱ Minute 10–15: Keys + .env.local

- [ ] **Settings → API** se copy:
  - Project URL
  - anon public key  
  - service_role key
- [ ] Project folder mein `.env.local` banao:

```
NEXT_PUBLIC_SUPABASE_URL=https://XXXX.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

---

## ⏱ Minute 15–20: Local test

Terminal:
```bash
cd C:\Users\Minahil\Projects\royal-rooms
npm install
npm run dev
```

- [ ] Browser: http://localhost:3000
- [ ] **Register** → email verify → **Login**

---

## ⏱ Minute 20–25: Admin banao (ZAROORI!)

Supabase → **Authentication → Users** → apna user → **UUID copy**

SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE id = 'APNA-UUID-YAHAN';
```

- [ ] Logout → Login → sidebar mein **Admin** dikhe

---

## ⏱ Minute 25–40: Demo data (presentation ke liye)

| Kaam | Kahan |
|------|-------|
| 2-3 rooms add | Rooms → Add Room |
| Staff account | Admin → Users → Create (role: staff) |
| Guest register | Naya tab → Register (ya dusra email) |
| Booking | Guest login → Reservations → Book Room |
| Bonus | Admin → Staff Bonus |
| Discount | Admin → Discounts |

---

## ⏱ Minute 40–50: Deploy (tum khud)

Vercel → Import project → **Environment Variables** (teeno keys):

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key |

Deploy ke baad Supabase mein add karo:
- Site URL: `https://tumhari-site.vercel.app`
- Redirect: `https://tumhari-site.vercel.app/auth/callback`

---

## ⏱ Minute 50–60: Final check

- [ ] Live site login/register
- [ ] Admin panel khulta hai
- [ ] Room + reservation kaam karti hai
- [ ] Group ko bata dena: roles (Admin / Staff / Customer)

---

## 🎤 Presentation mein 2 min demo script

1. "Ye Royal Rooms hotel system hai — Supabase database + realtime"
2. Login as **Admin** → dashboard dikhao
3. Rooms page → ek room add karo
4. Guest account se booking dikhao
5. Admin se staff ko bonus / customer ko discount
6. "Har user sirf apna data dekhta hai — security RLS se hai"

---

## 🆘 Agar time kam ho — email verify skip (sirf demo)

Presentation se pehle agar email slow hai:
- Supabase → Auth → Email → **Confirm email OFF** (temporary)
- Demo ke baad wapas ON kar dena

---

## Project folder

`C:\Users\Minahil\Projects\royal-rooms`

**Abhi Step 1 shuru karo — Supabase account!**
