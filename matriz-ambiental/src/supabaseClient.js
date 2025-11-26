import { createClient } from '@supabase/supabase-js'

// Pegamos las llaves directo aqui para evitar errores de lectura
const supabaseUrl = 'https://zaasfugfpmsdkxznvpih.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphYXNmdWdmcG1zZGt4em52cGloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwNTI3NDIsImV4cCI6MjA3OTYyODc0Mn0.ozsNvO5fAPlU5rupH6DTVpiy7c0tuJaQ4KqNw-6pqZg'

export const supabase = createClient(supabaseUrl, supabaseKey)