import { supabase } from '../lib/supabaseClient'

export const videoService = {
  async getAll(category = null) {
    let query = supabase
      .from('videos')
      .select('*, profiles(username, avatar_url)')
      .order('created_at', { ascending: false })

    if (category && category !== 'all') {
      query = query.eq('category', category)
    }

    const { data, error } = await query
    return { data, error }
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('videos')
      .select('*, profiles(username, avatar_url)')
      .eq('id', id)
      .single()
    return { data, error }
  },

  async search(searchTerm) {
    const { data, error } = await supabase
      .from('videos')
      .select('*, profiles(username, avatar_url)')
      .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async incrementViews(id) {
    const { data: video } = await supabase
      .from('videos')
      .select('views')
      .eq('id', id)
      .single()

    if (video) {
      await supabase
        .from('videos')
        .update({ views: video.views + 1 })
        .eq('id', id)
    }
  },

  async upload({ title, description, video_url, thumbnail_url, category, uploaded_by }) {
    const { data, error } = await supabase
      .from('videos')
      .insert([{ title, description, video_url, thumbnail_url, category, uploaded_by }])
      .select()
    return { data, error }
  },

  async delete(id) {
    const { error } = await supabase
      .from('videos')
      .delete()
      .eq('id', id)
    return { error }
  },

  async getCategories() {
    const { data } = await supabase
      .from('videos')
      .select('category')
    const categories = [...new Set(data?.map(v => v.category) || [])]
    return categories
  },
}
