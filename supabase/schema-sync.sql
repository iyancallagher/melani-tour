-- Opsional: jalankan di Supabase SQL Editor untuk fitur tambahan yang aman dengan RLS.

-- 1. RPC verifikasi kode pesanan untuk halaman Testimoni (tanpa membuka SELECT publik ke tabel bookings)
create or replace function public.verify_booking_code(p_code text)
returns table (
  id bigint,
  code text,
  package_id bigint,
  customer_name text,
  status text,
  package_name text
)
language sql
security definer
set search_path = public
as $$
  select
    b.id,
    b.code,
    b.package_id,
    b.customer_name,
    b.status,
    p.name as package_name
  from public.bookings b
  left join public.packages p on p.id = b.package_id
  where upper(b.code) = upper(trim(p_code))
  limit 1;
$$;

grant execute on function public.verify_booking_code(text) to anon, authenticated;

-- 2. Opsional: Bucket Storage publik untuk foto paket (jika ingin unggah file ke Supabase Storage)
insert into storage.buckets (id, name, public)
values ('package-photos', 'package-photos', true)
on conflict (id) do nothing;

create policy "Public read package photos"
on storage.objects for select
to public
using (bucket_id = 'package-photos');

create policy "Authenticated upload package photos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'package-photos');

create policy "Authenticated delete package photos"
on storage.objects for delete
to authenticated
using (bucket_id = 'package-photos');
