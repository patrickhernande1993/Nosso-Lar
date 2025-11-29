import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dxnohmqzsjwtszdecgnf.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4bm9obXF6c2p3dHN6ZGVjZ25mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MTkzMzAsImV4cCI6MjA3OTk5NTMzMH0.hhM9hKv8VEPWuwXX3Mvrl-345qHIwPm8vRllT8J53bI';

export const supabase = createClient(supabaseUrl, supabaseKey);