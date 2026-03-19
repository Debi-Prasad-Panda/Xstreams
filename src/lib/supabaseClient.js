import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://jnuwlcmylgqulnumffrp.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpudXdsY215bGdxdWxudW1mZnJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4OTQwODksImV4cCI6MjA4OTQ3MDA4OX0.J5tUsfpb7NlsooBkRYW24spVuxDT4SptPnefkVXocP8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
