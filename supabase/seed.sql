-- Seed data for Smooth City ("Infrastructure intelligence for accessible cities.")
-- 12 realistic Bangkok-style mock reports in English with realistic locations, coordinates, and images.

INSERT INTO public.reports (
    title,
    category,
    description,
    location_name,
    latitude,
    longitude,
    severity,
    accessibility_impact,
    location_importance,
    report_count,
    priority_score,
    status,
    image_url,
    created_at
) VALUES 
(
    'Broken sidewalk near bus stop',
    'Broken sidewalk',
    'The concrete slab has completely collapsed, leaving a large pit directly in front of the bus shelter. It is impossible for wheelchair users to board or disembark, and is a trip hazard for elderly people at night.',
    'Sukhumvit Soi 21 (Asoke Rd), near bus stop',
    13.7385,
    100.5612,
    4,
    5,
    4,
    1,
    80, -- 4 * 5 * 4 * 1
    'reported',
    'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '1 day'
),
(
    'Ramp near BTS station is too steep',
    'Dangerous ramp',
    'The wheelchair ramp connecting the ground floor to the BTS escalator landing has an incline of almost 25 degrees, which violates safety regulations. A wheelchair user would easily tip over backward without assistance.',
    'BTS Siam, Exit 4 Wheelchair Ramp',
    13.7451,
    100.5338,
    5,
    5,
    5,
    2,
    250, -- 5 * 5 * 5 * 2
    'reviewing',
    'https://images.unsplash.com/photo-1579684389782-64d84b5e9053?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '3 days'
),
(
    'Missing handrail on pedestrian bridge stairs',
    'Missing handrail',
    'The handrail on the south stairs of the overpass is completely missing due to corrosion. Visually impaired pedestrians and elderly people have nothing to hold on to while climbing this high overpass.',
    'Phahonyothin Rd Overpass, near BTS Ari Exit 2',
    13.7788,
    100.5441,
    3,
    4,
    4,
    1,
    48, -- 3 * 4 * 4 * 1
    'reported',
    'https://images.unsplash.com/photo-1616422285623-13ff0162193c?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '4 days'
),
(
    'Motorbikes blocking the walkway',
    'Blocked walkway',
    'Motorcycles regularly park on the sidewalk outside the hospital entrance, forcing wheelchair users and elderly patients to walk on the busy main road to get around them.',
    'Rama IV Road, outside Chulalongkorn Hospital',
    13.7311,
    100.5372,
    4,
    5,
    5,
    3,
    300, -- 4 * 5 * 5 * 3
    'reported',
    'https://images.unsplash.com/photo-1506521788723-85812b81d2ae?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '2 hours'
),
(
    'Bus stop without seating',
    'Bus stop without seating',
    'This busy bus terminal has only a metal pole indicator and no shelter or seating. Elderly commuters and pregnant women are forced to stand for up to 45 minutes waiting for public transport.',
    'In front of CentralWorld, Ratchadamri Rd',
    13.7468,
    100.5398,
    2,
    3,
    5,
    1,
    30, -- 2 * 3 * 5 * 1
    'fixed',
    'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '15 days'
),
(
    'Uneven pavement near local market',
    'Uneven surface',
    'Sidewalk slabs are unevenly lifted by overgrown tree roots, causing a multi-level surface that easily trips pedestrians. Strollers get stuck and cannot pass safely.',
    'Khlong Toei Market entrance sidewalk',
    13.7210,
    100.5585,
    4,
    4,
    4,
    1,
    64, -- 4 * 4 * 4 * 1
    'reported',
    'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '5 days'
),
(
    'Open drain cover near hospital',
    'Uneven surface',
    'A concrete sewer drain cover has split in half and fallen into the drain. This leaves a gaping hole on the side of the sidewalk which could easily swallow a pedestrian leg or crush a stroller wheel.',
    'Silom Soi 1, near Bangkok Christian Hospital',
    13.7278,
    100.5312,
    5,
    5,
    4,
    1,
    100, -- 5 * 5 * 4 * 1
    'reviewing',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '6 hours'
),
(
    'Poor lighting near pedestrian crossing',
    'Poor lighting',
    'The street lights above this busy zebra crossing are broken. Drivers cannot see pedestrians waiting to cross at night, resulting in multiple near-miss accidents for vulnerable seniors.',
    'Sathorn Soi 10 pedestrian crossing',
    13.7231,
    100.5298,
    4,
    4,
    3,
    1,
    48, -- 4 * 4 * 3 * 1
    'reported',
    'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '6 days'
),
(
    'Narrow sidewalk near school',
    'Blocked walkway',
    'The sidewalk has been narrowed to less than 50cm to accommodate utility poles. Strollers and wheelchairs cannot squeeze through, requiring them to steer into high-speed oncoming traffic.',
    'Convent Road, near St. Joseph Convent School',
    13.7262,
    100.5341,
    3,
    4,
    4,
    1,
    48, -- 3 * 4 * 4 * 1
    'fixed',
    'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '12 days'
),
(
    'Street vendor blocking wheelchair path',
    'Blocked walkway',
    'A food stall sets up permanently across the entire sidewalk width during lunch hours. Wheelchair users cannot pass through, causing significant gridlock and hazardous detours.',
    'Sukhumvit Soi 11 sidewalk',
    13.7401,
    100.5562,
    3,
    5,
    4,
    1,
    60, -- 3 * 5 * 4 * 1
    'reported',
    'https://images.unsplash.com/photo-1506521788723-85812b81d2ae?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '12 hours'
),
(
    'Damaged tactile paving near station',
    'Uneven surface',
    'The bright yellow tactile guide tiles for visually impaired users have cracked and peeled off. This breaks the guidance path and misleads blind individuals heading to the station entrance.',
    'BTS Phrom Phong Exit 1 tactile guidance path',
    13.7305,
    100.5691,
    4,
    5,
    5,
    1,
    100, -- 4 * 5 * 5 * 1
    'reported',
    'https://images.unsplash.com/photo-1579684389782-64d84b5e9053?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '2 days'
),
(
    'Flooded walkway after rain',
    'Uneven surface',
    'Poor drainage design causes this low-lying sidewalk section to accumulate up to 20cm of standing water after any brief rainfall. Pedestrians must wade through contaminated water.',
    'Ratchadapisek Rd, outside MRT Thailand Cultural Centre',
    13.7663,
    100.5701,
    4,
    4,
    4,
    1,
    64, -- 4 * 4 * 4 * 1
    'fixed',
    'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&q=80&w=800',
    NOW() - INTERVAL '8 days'
);
