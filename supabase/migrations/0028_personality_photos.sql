-- 0028_personality_photos.sql - Personality photos, faces re-hunt (8 Nov 2026)
--
-- OWNER ACTION: paste this whole file into the Supabase SQL editor and run it.
-- It is the only step needed on the database side; the image files themselves
-- ship in the site code under public/images/personalities/.
--
-- WHAT THIS FILE DOES, and nothing else:
--   * Sets a locally stored, licence-verified photo (image_url, image_credit,
--     image_licence) on 17 personality rows that still have NO photo.
--   * Every UPDATE is guarded with AND image_url IS NULL, so it can never
--     overwrite a photo that is already set, and it is safe to run twice.
--   * No row is created, deleted or re-verified; titles, summaries and every
--     other field are untouched.
--
-- HOW EACH PHOTO WAS VERIFIED (full record per person in
-- docs/media-registry/subjects/<slug>.json):
--   * Source: Wikimedia Commons only.
--   * Licence read from the Commons API extmetadata for the exact file:
--     public domain, CC0, CC BY or CC BY-SA only. Anything else was rejected.
--   * The image was viewed before acceptance: the face must be complete
--     (top of the head to the chin, both sides, air around the head), because
--     the cards crop the photo to a portrait frame.
--
-- The 8 personalities NOT in this file have no openly licensed photo on
-- Commons after a full search (name, category and Wikidata image checked):
-- Ameer Haider Khan Hoti (only a 73px thumbnail exists), Ashfaq Ahmed
-- (only his grave), Azam Khan Hoti, Bano Qudsia, Haider Zaman Khan,
-- Mir Muhammad Masum (only his minaret), Syed Nasir Hussain Shah and
-- Sadequain (only his artworks and grave). Their rows stay photo-less.

ALTER TABLE personalities ADD COLUMN IF NOT EXISTS image_url     text;
ALTER TABLE personalities ADD COLUMN IF NOT EXISTS image_credit  text;
ALTER TABLE personalities ADD COLUMN IF NOT EXISTS image_licence text;

-- Abdul Qadeer Khan - "Abdul Qadeer Khan.jpg", Waiza Rafique, CC BY-SA 4.0
UPDATE personalities
SET image_url     = '/images/personalities/abdul-qadeer-khan.webp',
    image_credit  = 'Waiza Rafique, via Wikimedia Commons',
    image_licence = 'CC BY-SA 4.0'
WHERE slug = 'abdul-qadeer-khan' AND image_url IS NULL;

-- Amrita Pritam - "Amrita Pritam.jpg", Amarjit Chandan, CC BY-SA 4.0
UPDATE personalities
SET image_url     = '/images/personalities/amrita-pritam.webp',
    image_credit  = 'Amarjit Chandan, via Wikimedia Commons',
    image_licence = 'CC BY-SA 4.0'
WHERE slug = 'amrita-pritam' AND image_url IS NULL;

-- Bahawal Khan I - portrait on a 1947 Bahawalpur postage stamp,
-- Post of Bahawalpur, public domain
UPDATE personalities
SET image_url     = '/images/personalities/bahawal-khan-i.webp',
    image_credit  = 'Post of Bahawalpur, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'bahawal-khan-i' AND image_url IS NULL;

-- Fatima Jinnah - magazine photograph of her arrival at Nishat Cinema,
-- Karachi, CC0
UPDATE personalities
SET image_url     = '/images/personalities/fatima-jinnah.webp',
    image_credit  = 'Magazine photograph, CC0, via Wikimedia Commons',
    image_licence = 'CC0'
WHERE slug = 'fatima-jinnah' AND image_url IS NULL;

-- Feroz Khan Noon - "Feroz Khan Noon.jpg", unknown author, public domain
UPDATE personalities
SET image_url     = '/images/personalities/feroz-khan-noon.webp',
    image_credit  = 'Unknown author, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'feroz-khan-noon' AND image_url IS NULL;

-- Habib Jalib - "Habib Jalib.jpg", Amarjit Chandan, CC BY 4.0
UPDATE personalities
SET image_url     = '/images/personalities/habib-jalib.webp',
    image_credit  = 'Amarjit Chandan, via Wikimedia Commons',
    image_licence = 'CC BY 4.0'
WHERE slug = 'habib-jalib' AND image_url IS NULL;

-- James Abbott - watercolour portrait by B. Baldwin, 1841,
-- National Portrait Gallery, public domain
UPDATE personalities
SET image_url     = '/images/personalities/james-abbott.webp',
    image_credit  = 'B. Baldwin, National Portrait Gallery, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'james-abbott' AND image_url IS NULL;

-- Syed Khurshid Ahmed Shah - "Syed Khurshid Ahmed Shah 2.jpg",
-- USAID Pakistan, public domain
UPDATE personalities
SET image_url     = '/images/personalities/khurshid-ahmed-shah.webp',
    image_credit  = 'USAID Pakistan, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'khurshid-ahmed-shah' AND image_url IS NULL;

-- Mehdi Hasan - portrait by Abrar Shah Termezi, c. 1975,
-- Amarjit Chandan collection, CC0
UPDATE personalities
SET image_url     = '/images/personalities/mehdi-hasan.webp',
    image_credit  = 'Abrar Shah Termezi, Amarjit Chandan collection, via Wikimedia Commons',
    image_licence = 'CC0'
WHERE slug = 'mehdi-hasan' AND image_url IS NULL;

-- Mohammad Hafeez - "Mohammad Hafeez in 2017.png", Pakistan Cricket, CC BY 3.0
UPDATE personalities
SET image_url     = '/images/personalities/mohammad-hafeez.webp',
    image_credit  = 'Pakistan Cricket, via Wikimedia Commons',
    image_licence = 'CC BY 3.0'
WHERE slug = 'mohammad-hafeez' AND image_url IS NULL;

-- Mushaf Ali Mir - "Kaisertufail.mushafamir.jpg", Kaiser Tufail, CC0
-- (he is the officer on the left, per the Commons description)
UPDATE personalities
SET image_url     = '/images/personalities/mushaf-ali-mir.webp',
    image_credit  = 'Kaiser Tufail, via Wikimedia Commons',
    image_licence = 'CC0'
WHERE slug = 'mushaf-ali-mir' AND image_url IS NULL;

-- Noor Jehan - portrait from Filmindia magazine (1948), public domain
UPDATE personalities
SET image_url     = '/images/personalities/noor-jehan.webp',
    image_credit  = 'Filmindia magazine, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'noor-jehan' AND image_url IS NULL;

-- Pervez Musharraf - Davos 2008 portrait, World Economic Forum, CC BY-SA 2.0
UPDATE personalities
SET image_url     = '/images/personalities/pervez-musharraf.webp',
    image_credit  = 'World Economic Forum, via Wikimedia Commons',
    image_licence = 'CC BY-SA 2.0'
WHERE slug = 'pervez-musharraf' AND image_url IS NULL;

-- Sadiq Muhammad Khan IV - official coronation portrait,
-- Bahawalpur Royal Family, CC0
UPDATE personalities
SET image_url     = '/images/personalities/sadiq-muhammad-khan-iv.webp',
    image_credit  = 'Bahawalpur Royal Family, via Wikimedia Commons',
    image_licence = 'CC0'
WHERE slug = 'sadiq-muhammad-khan-iv' AND image_url IS NULL;

-- Sadiq Muhammad Khan V - portrait aged 11 in 1915,
-- Imperial War Museum, public domain
UPDATE personalities
SET image_url     = '/images/personalities/sadiq-muhammad-khan-v.webp',
    image_credit  = 'Imperial War Museum, via Wikimedia Commons',
    image_licence = 'Public domain'
WHERE slug = 'sadiq-muhammad-khan-v' AND image_url IS NULL;

-- Sardar Mehtab Ahmed Khan - "Sardar Mehtab Ahmed Khan.jpg",
-- Atifsati, CC BY-SA 3.0
UPDATE personalities
SET image_url     = '/images/personalities/sardar-mehtab-abbasi.webp',
    image_credit  = 'Atifsati, via Wikimedia Commons',
    image_licence = 'CC BY-SA 3.0'
WHERE slug = 'sardar-mehtab-abbasi' AND image_url IS NULL;

-- Younis Khan - "Younus Khan 2010.jpg", Harrias, CC BY-SA 3.0
UPDATE personalities
SET image_url     = '/images/personalities/younis-khan.webp',
    image_credit  = 'Harrias, via Wikimedia Commons',
    image_licence = 'CC BY-SA 3.0'
WHERE slug = 'younis-khan' AND image_url IS NULL;
