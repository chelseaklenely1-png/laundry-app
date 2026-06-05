-- Buat tabel orders untuk aplikasi laundry
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  order_code TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  items TEXT,
  weight DECIMAL,
  price BIGINT,
  service_type TEXT,
  status TEXT DEFAULT 'Diterima', -- Diterima, Dicuci, Dikeringkan, Selesai
  payment_status TEXT DEFAULT 'Belum Lunas' -- Belum Lunas, Lunas
);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Buat policy supaya siapa saja bisa membaca data (untuk fitur tracking)
CREATE POLICY "Allow public select" ON orders FOR SELECT USING (true);

-- Buat policy supaya siapa saja bisa memasukkan data (untuk fitur booking)
CREATE POLICY "Allow public insert" ON orders FOR INSERT WITH CHECK (true);

-- Buat policy (SANGAT PENTING: Dalam produksi asli, ini harus dibatasi hanya untuk Admin)
-- Untuk keperluan demo ini, kita izinkan update dan delete secara publik.
CREATE POLICY "Allow public update" ON orders FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON orders FOR DELETE USING (true);
