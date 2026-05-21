import { supabase } from './supabase/client';
import { Report, ReportInput } from '@/types/report';

// Check if Supabase is properly configured
export const isSupabaseConfigured = (): boolean => {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
};

// Local fallback in-memory state for seamless demos
let fallbackReports: Report[] = [
  {
    id: '1',
    title: 'Broken sidewalk near bus stop',
    category: 'Broken sidewalk',
    description: 'The concrete slab has completely collapsed, leaving a large pit directly in front of the bus shelter. It is impossible for wheelchair users to board or disembark, and is a trip hazard for elderly people at night.',
    location_name: 'Sukhumvit Soi 21 (Asoke Rd), near bus stop',
    latitude: 13.7385,
    longitude: 100.5612,
    severity: 4,
    accessibility_impact: 5,
    location_importance: 4,
    report_count: 1,
    priority_score: 80,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    title: 'Ramp near BTS station is too steep',
    category: 'Dangerous ramp',
    description: 'The wheelchair ramp connecting the ground floor to the BTS escalator landing has an incline of almost 25 degrees, which violates safety regulations. A wheelchair user would easily tip over backward without assistance.',
    location_name: 'BTS Siam, Exit 4 Wheelchair Ramp',
    latitude: 13.7451,
    longitude: 100.5338,
    severity: 5,
    accessibility_impact: 5,
    location_importance: 5,
    report_count: 2,
    priority_score: 250,
    status: 'reviewing',
    image_url: 'https://images.unsplash.com/photo-1579684389782-64d84b5e9053?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    title: 'Missing handrail on pedestrian bridge stairs',
    category: 'Missing handrail',
    description: 'The handrail on the south stairs of the overpass is completely missing due to corrosion. Visually impaired pedestrians and elderly people have nothing to hold on to while climbing this high overpass.',
    location_name: 'Phahonyothin Rd Overpass, near BTS Ari Exit 2',
    latitude: 13.7788,
    longitude: 100.5441,
    severity: 3,
    accessibility_impact: 4,
    location_importance: 4,
    report_count: 1,
    priority_score: 48,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1616422285623-13ff0162193c?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    title: 'Motorbikes blocking the walkway',
    category: 'Blocked walkway',
    description: 'Motorcycles regularly park on the sidewalk outside the hospital entrance, forcing wheelchair users and elderly patients to walk on the busy main road to get around them.',
    location_name: 'Rama IV Road, outside Chulalongkorn Hospital',
    latitude: 13.7311,
    longitude: 100.5372,
    severity: 4,
    accessibility_impact: 5,
    location_importance: 5,
    report_count: 3,
    priority_score: 300,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1506521788723-85812b81d2ae?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    title: 'Bus stop without seating',
    category: 'Bus stop without seating',
    description: 'This busy bus terminal has only a metal pole indicator and no shelter or seating. Elderly commuters and pregnant women are forced to stand for up to 45 minutes waiting for public transport.',
    location_name: 'In front of CentralWorld, Ratchadamri Rd',
    latitude: 13.7468,
    longitude: 100.5398,
    severity: 2,
    accessibility_impact: 3,
    location_importance: 5,
    report_count: 1,
    priority_score: 30,
    status: 'fixed',
    image_url: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '6',
    title: 'Uneven pavement near local market',
    category: 'Uneven surface',
    description: 'Sidewalk slabs are unevenly lifted by overgrown tree roots, causing a multi-level surface that easily trips pedestrians. Strollers get stuck and cannot pass safely.',
    location_name: 'Khlong Toei Market entrance sidewalk',
    latitude: 13.7210,
    longitude: 100.5585,
    severity: 4,
    accessibility_impact: 4,
    location_importance: 4,
    report_count: 1,
    priority_score: 64,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1596280424566-f14d8f07b1d9?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '7',
    title: 'Open drain cover near hospital',
    category: 'Uneven surface',
    description: 'A concrete sewer drain cover has split in half and fallen into the drain. This leaves a gaping hole on the side of the sidewalk which could easily swallow a pedestrian leg or crush a stroller wheel.',
    location_name: 'Silom Soi 1, near Bangkok Christian Hospital',
    latitude: 13.7278,
    longitude: 100.5312,
    severity: 5,
    accessibility_impact: 5,
    location_importance: 4,
    report_count: 1,
    priority_score: 100,
    status: 'reviewing',
    image_url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '8',
    title: 'Poor lighting near pedestrian crossing',
    category: 'Poor lighting',
    description: 'The street lights above this busy zebra crossing are broken. Drivers cannot see pedestrians waiting to cross at night, resulting in multiple near-miss accidents for vulnerable seniors.',
    location_name: 'Sathorn Soi 10 pedestrian crossing',
    latitude: 13.7231,
    longitude: 100.5298,
    severity: 4,
    accessibility_impact: 4,
    location_importance: 3,
    report_count: 1,
    priority_score: 48,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '9',
    title: 'Narrow sidewalk near school',
    category: 'Blocked walkway',
    description: 'The sidewalk has been narrowed to less than 50cm to accommodate utility poles. Strollers and wheelchairs cannot squeeze through, requiring them to steer into high-speed oncoming traffic.',
    location_name: 'Convent Road, near St. Joseph Convent School',
    latitude: 13.7262,
    longitude: 100.5341,
    severity: 3,
    accessibility_impact: 4,
    location_importance: 4,
    report_count: 1,
    priority_score: 48,
    status: 'fixed',
    image_url: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '10',
    title: 'Street vendor blocking wheelchair path',
    category: 'Blocked walkway',
    description: 'A food stall sets up permanently across the entire sidewalk width during lunch hours. Wheelchair users cannot pass through, causing significant gridlock and hazardous detours.',
    location_name: 'Sukhumvit Soi 11 sidewalk',
    latitude: 13.7401,
    longitude: 100.5562,
    severity: 3,
    accessibility_impact: 5,
    location_importance: 4,
    report_count: 1,
    priority_score: 60,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1565123409695-7b5ef63a24b5?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '11',
    title: 'Damaged tactile paving near station',
    category: 'Uneven surface',
    description: 'The bright yellow tactile guide tiles for visually impaired users have cracked and peeled off. This breaks the guidance path and misleads blind individuals heading to the station entrance.',
    location_name: 'BTS Phrom Phong Exit 1 tactile guidance path',
    latitude: 13.7305,
    longitude: 100.5691,
    severity: 4,
    accessibility_impact: 5,
    location_importance: 5,
    report_count: 1,
    priority_score: 100,
    status: 'reported',
    image_url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '12',
    title: 'Flooded walkway after rain',
    category: 'Uneven surface',
    description: 'Poor drainage design causes this low-lying sidewalk section to accumulate up to 20cm of standing water after any brief rainfall. Pedestrians must wade through contaminated water.',
    location_name: 'Ratchadapisek Rd, outside MRT Thailand Cultural Centre',
    latitude: 13.7663,
    longitude: 100.5701,
    severity: 4,
    accessibility_impact: 4,
    location_importance: 4,
    report_count: 1,
    priority_score: 64,
    status: 'fixed',
    image_url: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&q=80&w=800',
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

// 1. Get all reports
export const getReports = async (): Promise<Report[]> => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('priority_score', { ascending: false });

    if (error) {
      console.error('Error fetching reports from Supabase:', error);
      throw error;
    }
    return data || [];
  } else {
    // Return mock reports sorted by priority score descending
    return [...fallbackReports].sort((a, b) => b.priority_score - a.priority_score);
  }
};

// 2. Get a report by its ID
export const getReportById = async (id: string): Promise<Report | null> => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error(`Error fetching report with id ${id} from Supabase:`, error);
      return null;
    }
    return data;
  } else {
    const report = fallbackReports.find((r) => r.id === id);
    return report || null;
  }
};

// 3. Create a new report
export const createReport = async (input: ReportInput): Promise<Report> => {
  const defaultReportCount = 1;
  const priorityScore =
    input.severity *
    input.accessibility_impact *
    input.location_importance *
    defaultReportCount;

  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('reports')
      .insert([
        {
          ...input,
          report_count: defaultReportCount,
          priority_score: priorityScore,
          status: 'reported',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Error creating report in Supabase:', error);
      throw error;
    }
    return data;
  } else {
    const newReport: Report = {
      ...input,
      id: Math.random().toString(36).substring(2, 11),
      report_count: defaultReportCount,
      priority_score: priorityScore,
      status: 'reported',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    fallbackReports = [newReport, ...fallbackReports];
    return newReport;
  }
};

// 4. Update the status of a report
export const updateReportStatus = async (
  id: string,
  status: 'reported' | 'reviewing' | 'fixed'
): Promise<Report> => {
  if (isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('reports')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Error updating status for report ${id} in Supabase:`, error);
      throw error;
    }
    return data;
  } else {
    const index = fallbackReports.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Report with id ${id} not found.`);
    }
    const updatedReport: Report = {
      ...fallbackReports[index],
      status,
      updated_at: new Date().toISOString(),
    };
    fallbackReports[index] = updatedReport;
    return updatedReport;
  }
};

// 5. Upload report image to Storage
export const uploadReportImage = async (file: File): Promise<string> => {
  if (isSupabaseConfigured()) {
    const fileExt = file.name.split('.').pop();
    // Path format: reports/{timestamp}-{randomString}.{extension}
    const randomString = Math.random().toString(36).substring(2, 9);
    const fileName = `reports/${Date.now()}-${randomString}.${fileExt}`;

    const { error } = await supabase.storage
      .from('report-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Error uploading image to Supabase Storage:', error);
      throw error;
    }

    // Get the public URL for the uploaded file
    const { data: publicUrlData } = supabase.storage
      .from('report-images')
      .getPublicUrl(fileName);

    return publicUrlData.publicUrl;
  } else {
    // In fallback mode, generate a temporary client-side Object URL so it displays in-browser
    return URL.createObjectURL(file);
  }
};
