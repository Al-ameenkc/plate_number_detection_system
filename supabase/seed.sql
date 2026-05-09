-- Demo plate registry rows
-- Safe to run in Supabase SQL Editor: adds extended columns if missing, then upserts rows.
-- Normalize rule: uppercase, alphanumeric only (matches app normalizePlate)

alter table public.plate_registry
  add column if not exists owner_photo_url text,
  add column if not exists driver_license_number text,
  add column if not exists date_of_birth date,
  add column if not exists gender text,
  add column if not exists marital_status text,
  add column if not exists blood_group text,
  add column if not exists vehicle_vin text,
  add column if not exists vehicle_engine_number text,
  add column if not exists vehicle_body_type text,
  add column if not exists vehicle_fuel_type text,
  add column if not exists vehicle_transmission text,
  add column if not exists vehicle_registration_expiry date,
  add column if not exists insurance_policy_number text,
  add column if not exists insurance_expiry date;

insert into public.plate_registry (
  plate_normalized, plate_display,
  vehicle_make, vehicle_model, vehicle_color, vehicle_year,
  owner_name, owner_address, owner_phone, notes,
  owner_photo_url, driver_license_number, date_of_birth, gender, marital_status, blood_group,
  vehicle_vin, vehicle_engine_number, vehicle_body_type, vehicle_fuel_type, vehicle_transmission,
  vehicle_registration_expiry, insurance_policy_number, insurance_expiry
) values
  (
    'ABC123XY', 'ABC-123-XY', 'Toyota', 'Camry', 'Silver', 2019,
    'Amina Bello', '12 Unity Road, Abuja', '+2348000000001', 'Demo fleet vehicle',
    'https://randomuser.me/api/portraits/women/65.jpg',
    'FCT-1991-DRV-004512', '1991-03-14', 'Female', 'Married', 'O+',
    'JTMHV05J504123456', '2AR-889211', 'Sedan', 'Petrol', 'CVT',
    '2026-08-31', 'MUT-NG-778821', '2026-12-15'
  ),
  (
    'LAG4251', 'LAG-4251', 'Honda', 'Accord', 'Black', 2020,
    'Chidi Okafor', '45 Marina Street, Lagos', '+2348000000002', null,
    'https://randomuser.me/api/portraits/men/32.jpg',
    'LAG-1993-DRV-009901', '1993-11-02', 'Male', 'Single', 'A+',
    '1HGCV1F34LA123456', 'K24Z3-44102', 'Sedan', 'Petrol', 'Automatic',
    '2026-06-30', 'LEA-NG-441200', '2026-11-01'
  ),
  (
    'KN123ABJ', 'KN 123 ABJ', 'Mercedes-Benz', 'C200', 'White', 2021,
    'Fatima Yusuf', '7 Zaria Road, Kano', '+2348000000003', 'Company car',
    'https://randomuser.me/api/portraits/women/44.jpg',
    'KAN-1988-DRV-002233', '1988-07-21', 'Female', 'Married', 'B+',
    'WDDWF4HB5FR123456', 'M274-920811', 'Sedan', 'Petrol', 'Automatic',
    '2027-01-15', 'SHA-NG-990011', '2027-01-10'
  ),
  (
    'ENU77GH', 'ENU-77-GH', 'Hyundai', 'Elantra', 'Blue', 2018,
    'Emeka Nwosu', '22 Ogui Road, Enugu', '+2348000000004', null,
    'https://randomuser.me/api/portraits/men/76.jpg',
    'ENU-1995-DRV-007744', '1995-01-30', 'Male', 'Single', 'O-',
    'KMHD84LF1JU123456', 'G4NK-551990', 'Sedan', 'Petrol', 'Automatic',
    '2026-04-20', 'COR-NG-223344', '2026-09-05'
  ),
  (
    'PHC990AA', 'PHC 990 AA', 'Ford', 'Ranger', 'Red', 2022,
    'Ngozi Eze', '10 Trans Amadi, Port Harcourt', '+2348000000005', null,
    'https://randomuser.me/api/portraits/women/68.jpg',
    'RIV-1990-DRV-003300', '1990-09-09', 'Female', 'Divorced', 'AB+',
    'WF0XXXGCDX1234567', 'TDCi-778812', 'Pickup', 'Diesel', 'Manual',
    '2027-03-01', 'AXA-NG-556677', '2027-02-28'
  ),
  (
    'LND35AA', 'LND-35AA', 'Toyota', 'Corolla', 'Graphite grey', 2017,
    'Ibrahim Suleiman', '18 Admiralty Way, Lekki Phase 1, Lagos', '+2348000000006', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/men/41.jpg',
    'LAG-1989-DRV-010045', '1989-05-22', 'Male', 'Married', 'O+',
    'JTDBU4EE7B9123456', '1ZR-FE-220118', 'Sedan', 'Petrol', 'Automatic',
    '2026-10-15', 'LEA-NG-601122', '2026-11-30'
  ),
  (
    'SHD367AA', 'SHD367AA', 'Honda', 'CR-V', 'Pearl white', 2019,
    'Halima Garba', '3 Kware Road, Sokoto', '+2348000000007', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/women/12.jpg',
    'SOK-1992-DRV-008811', '1992-08-14', 'Female', 'Married', 'A+',
    '2HKRW2H50KH123456', 'K24W-903441', 'SUV', 'Petrol', 'CVT',
    '2027-02-28', 'COR-NG-772200', '2027-01-20'
  ),
  (
    'KEF267GG', 'KEF-267GG', 'Nissan', 'Altima', 'Midnight black', 2020,
    'Yusuf Abdullahi', '9 Argungu Road, Birnin Kebbi', '+2348000000008', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/men/55.jpg',
    'KEB-1994-DRV-004422', '1994-12-03', 'Male', 'Single', 'B+',
    '1N4BL4DV5LC223344', 'QR25-661902', 'Sedan', 'Petrol', 'CVT',
    '2026-09-01', 'MUT-NG-889911', '2026-12-10'
  ),
  (
    'KJA193AA', 'KJA-193AA', 'Kia', 'Sportage', 'Steel silver', 2021,
    'Adaeze Okonkwo', '14 Independence Layout, Enugu', '+2348000000009', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/women/28.jpg',
    'ENU-1996-DRV-005577', '1996-02-18', 'Female', 'Single', 'O-',
    'KNDJCAAG4M7123456', 'G4NA-774120', 'SUV', 'Petrol', 'Automatic',
    '2027-04-30', 'AXA-NG-334455', '2027-03-15'
  ),
  (
    'TKP973AR', 'TKP-973AR', 'Toyota', 'RAV4', 'Abyss blue', 2018,
    'Tunde Bakare', '25 Rayfield Road, Jos', '+2348000000010', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/men/63.jpg',
    'PLT-1991-DRV-009933', '1991-11-07', 'Male', 'Married', 'AB+',
    'JTMZFREV0JD445566', 'A25A-FKS-55102', 'SUV', 'Petrol', 'Automatic',
    '2026-07-20', 'SHA-NG-220011', '2026-08-25'
  ),
  (
    'AA689GGE', 'AA689-GGE', 'Lexus', 'RX 350', 'Atomic silver', 2022,
    'Chioma Anozie', '6 GRA Phase 2, Port Harcourt', '+2348000000011', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/women/36.jpg',
    'RIV-1987-DRV-001144', '1987-04-29', 'Female', 'Married', 'A-',
    '2T2BZMCA8NC778899', '2GR-FKS-990011', 'SUV', 'Petrol', 'Automatic',
    '2027-06-10', 'LEA-NG-445566', '2027-05-01'
  ),
  (
    'GWA294NV', 'GWA-294NV', 'Volkswagen', 'Passat', 'Moss green', 2016,
    'Samuel Jonah', '32 Wuse II, Abuja', '+2348000000012', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/men/19.jpg',
    'FCT-1985-DRV-007700', '1985-09-16', 'Male', 'Divorced', 'B-',
    'WVWZZZ3CZGE112233', 'EA888-440812', 'Sedan', 'Petrol', 'Automatic',
    '2026-11-05', 'MUT-NG-112233', '2026-10-12'
  ),
  (
    'APP456CV', 'APP-456CV', 'Peugeot', '3008', 'Velvet red', 2023,
    'Patience Iyamu', '11 Ring Road, Benin City', '+2348000000013', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/women/52.jpg',
    'EDO-1998-DRV-003366', '1998-01-25', 'Female', 'Single', 'O+',
    'VR3USHNSKPW556677', 'EP6-ADTX-77120', 'SUV', 'Petrol', 'Automatic',
    '2027-08-18', 'COR-NG-998877', '2027-07-01'
  ),
  (
    'GGE123ZY', 'GGE-123ZY', 'Hyundai', 'Tucson', 'Tan brown', 2019,
    'Gbenga Eze', '4 Bodija Estate, Ibadan', '+2348000000014', 'User-seeded demo plate',
    'https://randomuser.me/api/portraits/men/84.jpg',
    'OYO-1993-DRV-002288', '1993-06-11', 'Male', 'Married', 'A+',
    'KM8J3CA40KU998877', 'G4FJ-662340', 'SUV', 'Petrol', 'Automatic',
    '2026-12-31', 'AXA-NG-667788', '2026-12-20'
  )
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
  owner_photo_url = excluded.owner_photo_url,
  driver_license_number = excluded.driver_license_number,
  date_of_birth = excluded.date_of_birth,
  gender = excluded.gender,
  marital_status = excluded.marital_status,
  blood_group = excluded.blood_group,
  vehicle_vin = excluded.vehicle_vin,
  vehicle_engine_number = excluded.vehicle_engine_number,
  vehicle_body_type = excluded.vehicle_body_type,
  vehicle_fuel_type = excluded.vehicle_fuel_type,
  vehicle_transmission = excluded.vehicle_transmission,
  vehicle_registration_expiry = excluded.vehicle_registration_expiry,
  insurance_policy_number = excluded.insurance_policy_number,
  insurance_expiry = excluded.insurance_expiry,
  updated_at = now();
