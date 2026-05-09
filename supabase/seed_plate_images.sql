-- Fake registry rows for the 10 test images in plate_numbers/
-- Run in Supabase SQL Editor after migrations.
-- Matching rule: OpenAI reads the plate from the photo → app normalizes to letters+digits only → must equal plate_normalized.
-- If your photos show different text, edit this file (or use the Registry UI) to match what the model returns.

insert into public.plate_registry (
  plate_normalized, plate_display, vehicle_make, vehicle_model, vehicle_color, vehicle_year,
  owner_name, owner_address, owner_phone, notes
) values
  ('LND492KJ', 'LND-492-KJ', 'Toyota', 'Corolla', 'White', 2020, 'Ibrahim Musa Danladi', '14 Admiralty Way, Lekki Phase 1, Lagos', '+2348011110001', 'Test image plate-01'),
  ('ABJ771QZ', 'ABJ-771-QZ', 'Lexus', 'RX 350', 'Black', 2021, 'Grace Okonkwo', '8 Gimbiya Street, Area 11, Abuja', '+2348022220002', 'Test image plate-02'),
  ('KAN883MT', 'KAN-883-MT', 'Honda', 'CR-V', 'Silver', 2019, 'Yusuf Abdullahi', '22 Bompai Road, Nassarawa GRA, Kano', '+2348033330003', 'Test image plate-03'),
  ('PHC104DF', 'PHC-104-DF', 'Hyundai', 'Tucson', 'Blue', 2022, 'Blessing Hart', '5 Stadium Road, Rumuomasi, Port Harcourt', '+2348044440004', 'Test image plate-04'),
  ('BEN556WR', 'BEN-556-WR', 'Nissan', 'Altima', 'Grey', 2018, 'Osaro Iyamu', '18 Sapele Road, Benin City', '+2348055550005', 'Test image plate-05'),
  ('ENR229PL', 'ENR-229-PL', 'Kia', 'Sportage', 'Red', 2023, 'Chinwe Eze', '9 Ogui Road, Enugu', '+2348066660006', 'Test image plate-06'),
  ('OND647YK', 'OND-647-YK', 'Ford', 'Edge', 'White', 2020, 'Tunde Bakare', '3 Igbatoro Road, Akure, Ondo', '+2348077770007', 'Test image plate-07'),
  ('GOM318HS', 'GOM-318-HS', 'Volkswagen', 'Tiguan', 'Black', 2021, 'Amina Usman', '11 Bauchi Road, Gombe', '+2348088880008', 'Test image plate-08'),
  ('ILR990NV', 'ILR-990-NV', 'Mazda', 'CX-5', 'Brown', 2019, 'Kunle Adeyemi', '7 Tanke Road, Ilorin', '+2348099990009', 'Test image plate-09'),
  ('JOS412TC', 'JOS-412-TC', 'Mitsubishi', 'Outlander', 'Green', 2022, 'Peter Pam', '4 Rayfield Road, Jos', '+2348000000010', 'Test image plate-10')
on conflict (plate_normalized) do update set
  plate_display = excluded.plate_display,
  vehicle_make = excluded.vehicle_make,
  vehicle_model = excluded.vehicle_model,
  vehicle_color = excluded.vehicle_color,
  vehicle_year = excluded.vehicle_year,
  owner_name = excluded.owner_name,
  owner_address = excluded.owner_address,
  owner_phone = excluded.owner_phone,
  notes = excluded.notes,
  updated_at = now();
